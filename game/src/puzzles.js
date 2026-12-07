// puzzles.js — every puzzle in Halloway House is solved from the story, in
// the order Maren tells it: rainwater before the bell, a lost thimble before
// a locked drawer, oil before steam, steam before the frozen lock, and the
// year Ada planted carved where the sun tells time. Anything else is a
// wrong guess, and the house learns it.

import { giveItem, removeItem, hasItem } from "./inventory.js";
import { recordWrongGuess, recordStorySolve, ringBell, isLocked } from "./house-memory.js";
import { marenOpening, marenNode, silasArrival } from "./dialogue.js";

export function initialFlags() {
  return {
    metMaren: false,
    thimbleMentioned: false,
    thimbleReturned: false,
    moonvineWatered: false,
    moonvineBloomed: false,
    marenSawBloom: false,
    marenScolded: false,
    marenBellComment: false,
    bellRungIdle: 0,
    bellRungAt: -10,
    drawerOpen: false,
    drawerLooted: false,
    valveOiled: false,
    valveTurned: false,
    vaultDoorUnlocked: false,
    yearKnown: false,
    vaultOpen: false,
    seedTaken: false,
    silasArrived: false,
  };
}

export const OBJECTIVES = {
  start: "Find a way into Ada Halloway's seed vault before Silas Vane buys the house.",
  thimble: "Find Maren's silver thimble — she heard it tick against tin by the watering can.",
  bloom: "Water the moonvine with rainwater, then ring the garden bell over it.",
  drawer: "Maren's drawer is open. Take what Ada left for frozen things.",
  valve: "Oil the rusty boiler valve, then turn it — steam thaws the vault lock.",
  vault: "Use the brass key on the seed vault door, then find the year Ada first planted.",
  seed: "The vault is open. Take the Ember Seed — and decide who it belongs to.",
  done: "The house has written its last line. For now.",
};

function wrong(state, itemId, hotspot) {
  const line = recordWrongGuess(state.memory, itemId, hotspot.id, hotspot.name);
  return { toast: line, toastWarn: true, sound: "thunk" };
}

function lockedReply(state, hotspot) {
  return {
    toast: `The ${hotspot.name} will not answer — the house locked it until the next bell. Ring the garden bell to reset it.`,
    toastWarn: true,
    sound: "thunk",
  };
}

export function interact(state, hotspot, verb, itemId, nowSeconds) {
  const f = state.flags;
  const inv = state.inventory;
  const id = hotspot.id;

  if (isLocked(state.memory, id) && id !== "garden-bell") return lockedReply(state, hotspot);

  if (hotspot.door) return useDoor(state, hotspot);

  if (id === "maren") {
    if (itemId === "silver-thimble") {
      removeItem(inv, "silver-thimble");
      f.thimbleReturned = true;
      f.drawerOpen = true;
      state.memory.trust += 2;
      recordStorySolve(state.memory, "Thimble returned. Maren unlocks Ada's drawer.");
      return {
        dialogue: {
          speaker: "Maren Cobb",
          text: "My thimble. Forty years that chain has held my keys, and you found it by listening. The drawer in the shed is open, Wren — oil can and Ada's journal page are yours. The house wrote this down in gold ink, I swear it.",
          choices: [{ label: "Thank you, Maren.", goto: "close" }],
        },
        objective: OBJECTIVES.drawer,
        sound: "chime",
      };
    }
    if (itemId) return wrong(state, itemId, hotspot);
    if (verb === "look") {
      return { toast: "Maren Cobb, housekeeper of forty years. She remembers everything you do — and so does the house." };
    }
    f.metMaren = true;
    const opening = marenOpening(state);
    if (state.memory.wrongGuesses >= 3) f.marenScolded = true;
    if (f.bellRungIdle >= 2) f.marenBellComment = true;
    return { dialogue: opening, sound: "talk" };
  }

  if (id === "rain-barrel") {
    if (verb === "look") return { toast: "A rain barrel under the gutter. A tin rain jar hangs on its rim. Rainwater only, Maren said — never tap water." };
    if (verb === "take" && !hasItem(inv, "rain-jar") && !hasItem(inv, "rain-jar-full")) {
      giveItem(inv, "rain-jar");
      return { toast: "You take the rain jar from the barrel's rim.", sound: "pickup" };
    }
    if (itemId === "rain-jar") {
      removeItem(inv, "rain-jar");
      giveItem(inv, "rain-jar-full");
      recordStorySolve(state.memory, "Rain jar filled at the barrel.");
      return { toast: "You fill the jar with cold rainwater.", sound: "splash", objective: OBJECTIVES.bloom };
    }
    if (itemId) return wrong(state, itemId, hotspot);
    return { toast: "Rainwater, cold and clean. The moonvine would know the difference." };
  }

  if (id === "moonvine") {
    if (verb === "look") {
      return {
        toast: f.moonvineBloomed
          ? "The moonvine is in full bloom, flowers lit like small lamps. Something brass glints in its pot."
          : "Ada's moonvine. It sulks at tap water and sleeps through daylight. Rainwater and a bell, Maren said.",
      };
    }
    if (itemId === "rain-jar-full") {
      removeItem(inv, "rain-jar-full");
      giveItem(inv, "rain-jar");
      f.moonvineWatered = true;
      recordStorySolve(state.memory, "Moonvine watered with rainwater.");
      return { toast: "You water the moonvine with rainwater. Its leaves lift, listening. Now — the bell.", sound: "splash" };
    }
    if (itemId) return wrong(state, itemId, hotspot);
    if ((verb === "take" || verb === "use") && f.moonvineBloomed && !hasItem(inv, "brass-key") && !f.vaultDoorUnlocked) {
      giveItem(inv, "brass-key");
      recordStorySolve(state.memory, "Brass key taken from the moonvine's pot.");
      return { toast: "In the pot, under the blooms: a brass key. Ada's gardeners' secret.", sound: "pickup", objective: OBJECTIVES.valve };
    }
    if (verb === "use" && !f.moonvineWatered) {
      return { toast: "You touch a leaf. It curls away. Rainwater first — the story's order, not yours." };
    }
    return { toast: "The moonvine waits. Rainwater, then the bell." };
  }

  if (id === "garden-bell") {
    if (verb === "look") return { toast: "The garden bell Ada rang for the moonvine. The house still listens for it — ringing it resets anything the house has locked." };
    if (itemId) return wrong(state, itemId, hotspot);
    f.bellRungAt = nowSeconds;
    const unlocked = ringBell(state.memory);
    if (f.moonvineWatered && !f.moonvineBloomed) {
      f.moonvineBloomed = true;
      recordStorySolve(state.memory, "Bell rung over the watered moonvine. It blooms.");
      return { toast: "The bell rings over the watered moonvine — and it blooms, flowers opening like small lamps. Something brass glints in the pot.", sound: "bell" };
    }
    if (!f.moonvineWatered && !f.moonvineBloomed) f.bellRungIdle += 1;
    return {
      toast: unlocked.length
        ? "The bell rings. Somewhere, a lock the house set clicks open again."
        : "The bell rings over the glasshouse. The house listens, and writes nothing down.",
      sound: "bell",
    };
  }

  if (id === "watering-can") {
    if (verb === "look") {
      return {
        toast: f.thimbleMentioned && !f.thimbleReturned
          ? "There — something silver glints inside the spout. Maren's thimble, exactly where she heard it tick."
          : "A watering can. Its spout looks oddly bright inside, as if something silver were caught there.",
      };
    }
    if ((verb === "take" || verb === "use") && f.thimbleMentioned && !f.thimbleReturned && !hasItem(inv, "silver-thimble")) {
      giveItem(inv, "silver-thimble");
      recordStorySolve(state.memory, "Silver thimble found in the watering can's spout.");
      return { toast: "You fish Maren's silver thimble out of the spout. She'll want this back.", sound: "pickup", objective: OBJECTIVES.thimble };
    }
    if (itemId) return wrong(state, itemId, hotspot);
    return { toast: "You can't see why you'd carry the whole can. Something about its spout, though…" };
  }

  if (id === "drawer") {
    if (verb === "look") {
      return { toast: f.drawerOpen ? "Ada's drawer, unlocked by Maren. An oil can and a journal page lie inside." : "Ada's drawer, locked. Maren keeps the key on her thimble chain." };
    }
    if (itemId) return wrong(state, itemId, hotspot);
    if (!f.drawerOpen) return { toast: "Locked. Maren's thimble chain holds the key — and the thimble is lost in the conservatory." };
    if (!f.drawerLooted) {
      f.drawerLooted = true;
      giveItem(inv, "oil-can");
      giveItem(inv, "journal-page");
      recordStorySolve(state.memory, "Oil can and journal page taken from Ada's drawer.");
      return { toast: "You take the oil can and Ada's journal page: \"The vault keeps the year I first planted. It is carved where the sun tells time.\"", sound: "pickup", objective: OBJECTIVES.valve };
    }
    return { toast: "The drawer is empty now. Ada kept little, and meant all of it." };
  }

  if (id === "valve") {
    if (verb === "look") {
      return { toast: f.valveOiled ? "The valve, oiled and willing. The steam pipe behind it runs to the vault door's frozen lock." : "A rusty boiler valve, seized solid. Ada's journal would call this a thing that sticks every winter." };
    }
    if (itemId === "oil-can") {
      if (f.valveOiled) return { toast: "Already oiled. Turn it." };
      f.valveOiled = true;
      recordStorySolve(state.memory, "Boiler valve oiled.");
      return { toast: "You oil the valve. It sighs, and turns a quarter-inch on its own.", sound: "squeak" };
    }
    if (itemId) return wrong(state, itemId, hotspot);
    if (!f.valveOiled) {
      return wrong(state, null, hotspot);
    }
    if (!f.valveTurned) {
      f.valveTurned = true;
      recordStorySolve(state.memory, "Valve turned. Steam thaws the vault lock.");
      return { toast: "The valve turns. Steam sighs through the pipe behind the vault door — the frozen lock thaws with a tick of melting ice.", sound: "steam", objective: OBJECTIVES.vault };
    }
    return { toast: "Steam drifts from the boiler. The vault lock is thawed and waiting." };
  }

  if (id === "sundial") {
    if (itemId) return wrong(state, itemId, hotspot);
    if (!f.yearKnown) {
      f.yearKnown = true;
      recordStorySolve(state.memory, "Sundial read: Ada planted in 1911.");
      return { toast: "Carved in the sundial's stone: 1911 — the year Ada first planted. Where the sun tells time, exactly as her journal said.", sound: "chime" };
    }
    return { toast: "1911. Ada's first planting, carved where the sun tells time." };
  }

  if (id === "vault-door") {
    if (verb === "look") {
      return { toast: f.vaultOpen ? "The vault stands open. Inside, on black velvet, the Ember Seed glows like a held coal." : "A round brass vault door with four number wheels. It keeps the year Ada first planted." };
    }
    if (itemId) return wrong(state, itemId, hotspot);
    if (f.vaultOpen && !f.seedTaken) {
      f.seedTaken = true;
      giveItem(inv, "ember-seed");
      recordStorySolve(state.memory, "The Ember Seed taken from the vault.");
      return { toast: "You lift the Ember Seed. It is warm as a held coal — and behind you, a floorboard ticks like a tongue.", sound: "pickup", objective: OBJECTIVES.seed, silas: true };
    }
    if (f.vaultOpen) return { toast: "The vault is empty. The seed's warmth is in your pocket now." };
    return { openDial: true, sound: "clunk" };
  }

  if (id === "portrait") {
    if (itemId) return wrong(state, itemId, hotspot);
    return { toast: "Ada Halloway, painted the year she planted the moonvine. She looks like someone who hid keys in flowerpots on purpose." };
  }

  return { toast: "Nothing answers." };
}

function useDoor(state, hotspot) {
  const f = state.flags;
  if (hotspot.id === "door-vault") {
    if (!hasItem(state.inventory, "brass-key") && !f.vaultDoorUnlocked) {
      return { toast: "Locked. A brass keyhole, green with age. Ada hid her keys where flowers open." };
    }
    if (!f.valveTurned && !f.vaultDoorUnlocked) {
      return { toast: "The brass key turns — but the lock is frozen stiff. The boiler's steam pipe runs behind this door. Oil, then steam, then this." };
    }
    if (!f.vaultDoorUnlocked) {
      f.vaultDoorUnlocked = true;
      recordStorySolve(state.memory, "Vault door unlocked with the brass key.");
      return { goRoom: "vault", toast: "The thawed lock clicks. The vault room breathes cold, seed-smelling air.", sound: "unlock" };
    }
    return { goRoom: "vault", sound: "door" };
  }
  return { goRoom: hotspot.door, sound: "door" };
}

export function tryVaultCombination(state, digits) {
  const f = state.flags;
  if (digits.join("") === "1911") {
    f.vaultOpen = true;
    recordStorySolve(state.memory, "Vault opened with the year 1911.");
    return { toast: "1911. The wheels settle, the door sighs open — and the Ember Seed glows on black velvet.", sound: "unlock", objective: OBJECTIVES.seed, closeDial: true };
  }
  const line = recordWrongGuess(state.memory, "combination", "vault-door", "Seed Vault");
  return {
    toast: f.yearKnown
      ? `Wrong. The house writes it down. ${line}`
      : `Wrong — and guessing is exactly what the house learns from. ${line}`,
    toastWarn: true,
    sound: "thunk",
    closeDial: isLocked(state.memory, "vault-door"),
  };
}

export function dialogueChoice(state, goto) {
  if (goto === "close") return { close: true };
  if (goto === "ending-bloom" || goto === "ending-sell") return { ending: goto };
  const node = marenNode(state, goto);
  if (node) return { dialogue: node };
  return { close: true };
}

export function silasDialogue(state) {
  state.flags.silasArrived = true;
  return silasArrival(state);
}
