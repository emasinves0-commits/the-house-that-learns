// main.js — the conductor. It boots the house, keeps the frame loop
// breathing, and routes every click and keypress: a click on a hotspot
// walks Wren to it and only then interacts, the cursor always names what
// answers back, and every result — toast, dialogue, room change, ending
// — is applied in one place so the ledger stays honest.

import { drawRoom, FLOOR_Y } from "./scenes.js";
import { makeWalker, walkTo, updateWalker, drawWren, drawMaren, drawSilas, drawPortrait } from "./character.js";
import { hotspotAt, cursorLabelFor, HOTSPOTS } from "./hotspots.js";
import { makeHouseMemory, bookEntry, isLocked } from "./house-memory.js";
import { makeInventory, renderInventoryStrip, giveItem, ITEMS } from "./inventory.js";
import { initialFlags, interact, tryVaultCombination, dialogueChoice, silasDialogue, OBJECTIVES } from "./puzzles.js";
import { ENDINGS } from "./dialogue.js";
import { makeHud, refreshHud, setObjective, showToast } from "./hud.js";
import { playSound } from "./audio.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const cursorLabel = document.getElementById("cursor-label");
const dialogueEl = document.getElementById("dialogue");

const portraitCanvas = document.createElement("canvas");
portraitCanvas.width = 84;
portraitCanvas.height = 104;
document.getElementById("dialogue-portrait").appendChild(portraitCanvas);

const state = {
  room: "conservatory",
  flags: initialFlags(),
  memory: makeHouseMemory(),
  inventory: makeInventory(),
  verb: "use",
  roomsVisited: new Set(["conservatory"]),
  hotspotsFound: new Set(),
  started: false,
  dialogueOpen: false,
  dialOpen: false,
  ended: false,
  silasPresent: false,
  startedAt: performance.now(),
};

const wren = makeWalker(560);
const MAREN_X = 270;
const SILAS_X = 560;
let mouse = { x: 640, y: 300, inside: false };
let hoverHotspot = null;
let tabIndex = -1;
let dialDigits = [0, 0, 0, 0];
const hud = makeHud();

function nowSeconds() {
  return (performance.now() - state.startedAt) / 1000;
}

// ---------- HUD + inventory refresh ----------

function syncVerbButtons() {
  document.querySelectorAll(".verb").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.verb === state.verb);
  });
}

function pickInventoryItem(id) {
  state.inventory.selected = state.inventory.selected === id ? null : id;
  if (state.inventory.selected) {
    showToast(hud, `${ITEMS[id].name} — ${ITEMS[id].blurb} Now click where to use it.`);
    state.verb = "use";
    syncVerbButtons();
  }
  refreshAll();
}

function refreshAll() {
  refreshHud(hud, state);
  renderInventoryStrip(state.inventory, document.getElementById("inventory-strip"), pickInventoryItem);
}

document.querySelectorAll(".verb").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.verb = btn.dataset.verb;
    if (state.verb !== "use") state.inventory.selected = null;
    syncVerbButtons();
    refreshAll();
  });
});

// ---------- dialogue ----------

function openDialogue(dialogue) {
  state.dialogueOpen = true;
  dialogueEl.hidden = false;
  document.getElementById("dialogue-speaker").textContent = dialogue.speaker;
  document.getElementById("dialogue-text").textContent = dialogue.text;
  drawPortrait(portraitCanvas.getContext("2d"), dialogue.speaker === "Silas Vane" ? "silas" : "maren");

  const choicesEl = document.getElementById("dialogue-choices");
  choicesEl.innerHTML = "";
  for (const choice of dialogue.choices) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.textContent = choice.label;
    btn.addEventListener("click", () => {
      const result = dialogueChoice(state, choice.goto);
      if (result.ending) {
        closeDialogue();
        showEnding(result.ending);
      } else if (result.dialogue) {
        openDialogue(result.dialogue);
      } else {
        closeDialogue();
      }
      refreshAll();
    });
    choicesEl.appendChild(btn);
  }
}

function closeDialogue() {
  state.dialogueOpen = false;
  dialogueEl.hidden = true;
}

// ---------- endings ----------

function showEnding(endingId) {
  state.ended = true;
  const ending = ENDINGS[endingId];
  document.getElementById("ending-title").textContent = ending.title;
  document.getElementById("ending-text").textContent = ending.text;
  const m = state.memory;
  document.getElementById("ending-ledger").textContent =
    `The house's book, closed: Bell ${m.bell} · Trust ${m.trust} · Suspicion ${m.suspicion} · ` +
    `Wrong guesses ${m.wrongGuesses} · Learned pairs ${m.learnedPairs.size} · ` +
    `Rooms ${state.roomsVisited.size}/3 · Hotspots ${state.hotspotsFound.size}/9 · Endings 2`;
  document.getElementById("ending").hidden = false;
  setObjective(hud, OBJECTIVES.done);
  playSound("bell");
}

document.getElementById("ending-restart").addEventListener("click", () => {
  window.location.search = "";
});

// ---------- the vault dial ----------

function buildDial() {
  const wheels = document.getElementById("vault-wheels");
  wheels.innerHTML = "";
  dialDigits.forEach((digit, i) => {
    const wheel = document.createElement("div");
    wheel.className = "wheel";

    const up = document.createElement("button");
    up.type = "button";
    up.className = "wheel-up";
    up.setAttribute("aria-label", `Wheel ${i + 1} up`);
    up.textContent = "▲";
    up.addEventListener("click", () => {
      dialDigits[i] = (dialDigits[i] + 1) % 10;
      buildDial();
      playSound("clunk");
    });

    const face = document.createElement("div");
    face.className = "digit";
    face.textContent = String(digit);

    const down = document.createElement("button");
    down.type = "button";
    down.className = "wheel-down";
    down.setAttribute("aria-label", `Wheel ${i + 1} down`);
    down.textContent = "▼";
    down.addEventListener("click", () => {
      dialDigits[i] = (dialDigits[i] + 9) % 10;
      buildDial();
      playSound("clunk");
    });

    wheel.appendChild(up);
    wheel.appendChild(face);
    wheel.appendChild(down);
    wheels.appendChild(wheel);
  });
}

function openDial() {
  state.dialOpen = true;
  document.getElementById("vault-dial").hidden = false;
  buildDial();
}

function closeDial() {
  state.dialOpen = false;
  document.getElementById("vault-dial").hidden = true;
}

document.getElementById("vault-try").addEventListener("click", () => {
  const result = tryVaultCombination(state, dialDigits);
  applyResult(result);
  if (result.closeDial) closeDial();
});

document.getElementById("vault-close").addEventListener("click", closeDial);

// ---------- applying puzzle results ----------

const ROOM_ENTRY_X = { conservatory: 200, shed: 1050, vault: 200 };

function applyResult(result) {
  if (!result) return;
  if (result.sound) playSound(result.sound);
  if (result.toast) showToast(hud, result.toast, result.toastWarn);
  if (result.objective) setObjective(hud, result.objective);
  if (result.goRoom) {
    state.room = result.goRoom;
    state.roomsVisited.add(result.goRoom);
    wren.x = ROOM_ENTRY_X[result.goRoom] ?? 200;
    wren.targetX = wren.x;
  }
  if (result.openDial) openDial();
  if (result.dialogue) openDialogue(result.dialogue);
  if (result.silas) {
    state.silasPresent = true;
    setTimeout(() => openDialogue(silasDialogue(state)), 1400);
  }
  refreshAll();
}

function doInteract(hotspot) {
  state.hotspotsFound.add(hotspot.id);
  const itemId = state.inventory.selected;
  const result = interact(state, hotspot, state.verb, itemId, nowSeconds());
  if (itemId && !result.openDial) state.inventory.selected = null;
  applyResult(result);
}

// ---------- input ----------

function stagePos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function inputLocked() {
  return !state.started || state.ended || state.dialogueOpen || state.dialOpen;
}

canvas.addEventListener("mousemove", (event) => {
  mouse = { ...stagePos(event), inside: true };
});

canvas.addEventListener("mouseleave", () => {
  mouse.inside = false;
  cursorLabel.hidden = true;
});

canvas.addEventListener("click", (event) => {
  if (inputLocked()) return;
  const pos = stagePos(event);
  const hotspot = hotspotAt(state.room, pos.x, pos.y);
  if (hotspot) {
    walkTo(wren, hotspot.standX, () => doInteract(hotspot));
    playSound("step");
  } else if (pos.y > 330) {
    walkTo(wren, pos.x);
    playSound("step");
  }
});

const VERB_KEYS = { 1: "look", 2: "use", 3: "talk", 4: "take" };
const KEY_STEP = 46;

window.addEventListener("keydown", (event) => {
  if (!state.started || state.ended) return;
  const key = event.key.toLowerCase();

  if (VERB_KEYS[key]) {
    state.verb = VERB_KEYS[key];
    syncVerbButtons();
    return;
  }
  if (key === "escape") {
    if (state.dialOpen) closeDial();
    else if (state.dialogueOpen) closeDialogue();
    return;
  }
  if (state.dialogueOpen || state.dialOpen) return;

  if (key === "a" || key === "arrowleft") {
    walkTo(wren, wren.x - KEY_STEP);
  } else if (key === "d" || key === "arrowright") {
    walkTo(wren, wren.x + KEY_STEP);
  } else if (key === "tab") {
    event.preventDefault();
    const list = HOTSPOTS[state.room];
    tabIndex = (tabIndex + 1) % list.length;
    const h = list[tabIndex];
    mouse = { x: (h.rect[0] + h.rect[2]) / 2, y: (h.rect[1] + h.rect[3]) / 2, inside: true };
    walkTo(wren, h.standX);
  } else if (key === "e") {
    let nearest = null;
    let best = Infinity;
    for (const h of HOTSPOTS[state.room]) {
      const d = Math.abs(h.standX - wren.x);
      if (d < best) { best = d; nearest = h; }
    }
    if (nearest) walkTo(wren, nearest.standX, () => doInteract(nearest));
  }
});

// ---------- hotspot markers ----------

// Every hotspot wears its name in a small tag, so a single frame shows
// what answers back — and a spot the house has locked says so in red,
// with the bell named as its only key. The punishment stays visible.
function drawHotspotMarkers(t) {
  for (const h of HOTSPOTS[state.room]) {
    const cx = (h.rect[0] + h.rect[2]) / 2;
    const cy = h.rect[1] + 14;
    const isHover = hoverHotspot && hoverHotspot.id === h.id;
    const pulse = 0.55 + Math.sin(t * 3 + cx * 0.02) * 0.25;

    ctx.save();
    ctx.globalAlpha = isHover ? 1 : pulse;
    ctx.fillStyle = isHover ? "#f4c95d" : "#e8dcc0";
    ctx.beginPath();
    ctx.arc(cx, cy, isHover ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(20,26,20,0.8)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    const locked = isLocked(state.memory, h.id);
    const tag = locked ? `${h.name} · LOCKED till bell` : h.name;
    ctx.save();
    ctx.font = "bold 12px Georgia";
    const tagW = ctx.measureText(tag).width + 14;
    const tagX = Math.max(4, Math.min(canvas.width - tagW - 4, cx - tagW / 2));
    const tagY = Math.max(4, cy - 30);
    ctx.fillStyle = locked ? "rgba(88,24,20,0.92)" : "rgba(18,28,20,0.85)";
    ctx.strokeStyle = locked ? "#e07856" : "rgba(232,220,192,0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(tagX, tagY, tagW, 19, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = locked ? "#ffd9c9" : "#f2e7c9";
    ctx.textAlign = "center";
    ctx.fillText(tag, tagX + tagW / 2, tagY + 13.5);
    ctx.restore();

    if (isHover) {
      ctx.save();
      ctx.strokeStyle = "rgba(244,201,93,0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(h.rect[0], h.rect[1], h.rect[2] - h.rect[0], h.rect[3] - h.rect[1]);
      ctx.restore();
    }
  }
}

// ---------- frame loop ----------

let lastFrameAt = performance.now();

function frame() {
  const t = nowSeconds();
  // Real elapsed time, capped: Wren keeps the same pace on a 120 Hz
  // screen, a 30 Hz laptop, or a throttled background tab.
  const frameNow = performance.now();
  const dt = Math.min(0.05, Math.max(0.001, (frameNow - lastFrameAt) / 1000));
  lastFrameAt = frameNow;

  updateWalker(wren, dt);
  drawRoom(ctx, state.room, t, state);
  if (state.room === "conservatory") drawMaren(ctx, MAREN_X, FLOOR_Y, t, state.dialogueOpen);
  if (state.room === "vault" && state.silasPresent) drawSilas(ctx, SILAS_X, FLOOR_Y, t);
  drawWren(ctx, wren, FLOOR_Y);

  hoverHotspot = mouse.inside && state.started && !state.dialogueOpen && !state.dialOpen
    ? hotspotAt(state.room, mouse.x, mouse.y)
    : null;
  if (state.started && !state.ended) drawHotspotMarkers(t);

  const selectedName = state.inventory.selected ? ITEMS[state.inventory.selected].name : null;
  const label = cursorLabelFor(state.verb, hoverHotspot, selectedName);
  if (label && mouse.inside) {
    const wrap = document.getElementById("stage-wrap").getBoundingClientRect();
    const rect = canvas.getBoundingClientRect();
    cursorLabel.textContent = label;
    cursorLabel.hidden = false;
    cursorLabel.style.left = `${((mouse.x / canvas.width) * rect.width) + (rect.left - wrap.left)}px`;
    cursorLabel.style.top = `${((mouse.y / canvas.height) * rect.height) + (rect.top - wrap.top)}px`;
  } else {
    cursorLabel.hidden = true;
  }

  requestAnimationFrame(frame);
}

// ---------- boot ----------

function startGame() {
  state.started = true;
  document.getElementById("title-screen").hidden = true;
  bookEntry(state.memory, "Wren Halloway returns to the house.");
  refreshAll();
  showToast(hud, "Halloway House, Vesper Point. Maren Cobb is dusting the ferns — she remembers everything. Talk to her first.");
}

document.getElementById("title-start").addEventListener("click", startGame);

// ---------- deterministic screenshot states (?shot=cover|dialogue|vault|ending) ----------

function placeWren(x, facing) {
  wren.x = x;
  wren.targetX = x;
  wren.facing = facing;
}

function shotCover() {
  const f = state.flags;
  f.metMaren = true;
  f.thimbleMentioned = true;
  f.moonvineWatered = true;
  f.moonvineBloomed = true;
  f.bellRungAt = nowSeconds();
  giveItem(state.inventory, "rain-jar");
  giveItem(state.inventory, "brass-key");
  state.memory.trust = 2;
  state.memory.bell = 2;
  state.memory.wrongGuesses = 3;
  state.memory.suspicion = 2;
  state.memory.learnedPairs.add("rain-jar>moonvine");
  state.memory.learnedPairs.add("rain-jar>rain-barrel");
  state.memory.learnedPairs.add("brass-key>rain-barrel");
  // Three guesses at the barrel taught the house to lock it: the cover
  // frame shows the mechanic's price, not just its promise.
  state.memory.hotspotStrikes.set("rain-barrel", 3);
  state.memory.lockedUntilBell.set("rain-barrel", state.memory.bell);
  bookEntry(state.memory, "Bell rung over the watered moonvine. It blooms.");
  bookEntry(state.memory, "Wrong guess at the Moonvine. The house writes it down.");
  bookEntry(state.memory, "The Rain Barrel will not answer until the next bell.");
  state.hotspotsFound = new Set(["moonvine", "rain-barrel", "garden-bell", "watering-can", "maren"]);
  placeWren(880, 1);
  mouse = { x: 985, y: 300, inside: true };
  setObjective(hud, OBJECTIVES.valve);
  showToast(hud, "The bell rings over the watered moonvine — and it blooms, flowers opening like small lamps. Something brass glints in the pot.", false, true);
}

function shotDialogue() {
  const f = state.flags;
  f.metMaren = true;
  f.thimbleMentioned = true;
  state.memory.trust = 3;
  state.memory.wrongGuesses = 3;
  state.memory.suspicion = 2;
  state.memory.bell = 2;
  state.memory.learnedPairs.add("rain-jar>moonvine");
  state.memory.learnedPairs.add("rain-jar>drawer");
  bookEntry(state.memory, "Wrong guess at Ada's Drawer. The house writes it down.");
  bookEntry(state.memory, "Silver thimble found in the watering can's spout.");
  giveItem(state.inventory, "silver-thimble");
  giveItem(state.inventory, "rain-jar");
  state.hotspotsFound = new Set(["moonvine", "rain-barrel", "garden-bell", "watering-can", "maren", "drawer"]);
  placeWren(340, -1);
  hud.toast.hidden = true;
  openDialogue({
    speaker: "Maren Cobb",
    text: "I counted 3 guesses, Wren. So did the house — it writes them in its book, same as me. Try listening to the story of this place instead of shaking every handle.",
    choices: [
      { label: "What story should I listen to?", goto: "story" },
      { label: "I found your thimble, Maren.", goto: "close" },
      { label: "Sorry, Maren.", goto: "close" },
    ],
  });
  setObjective(hud, OBJECTIVES.thimble);
}

function shotVault() {
  const f = state.flags;
  f.metMaren = true;
  f.thimbleReturned = true;
  f.drawerOpen = true;
  f.drawerLooted = true;
  f.valveOiled = true;
  f.valveTurned = true;
  f.vaultDoorUnlocked = true;
  f.yearKnown = true;
  state.room = "vault";
  state.roomsVisited = new Set(["conservatory", "shed", "vault"]);
  state.memory.trust = 6;
  state.memory.bell = 3;
  state.memory.wrongGuesses = 2;
  state.memory.learnedPairs.add("combination>vault-door");
  bookEntry(state.memory, "Sundial read: Ada planted in 1911.");
  bookEntry(state.memory, "Valve turned. Steam thaws the vault lock.");
  giveItem(state.inventory, "brass-key");
  giveItem(state.inventory, "journal-page");
  state.hotspotsFound = new Set(["moonvine", "rain-barrel", "garden-bell", "watering-can", "maren", "drawer", "valve", "sundial", "vault-door"]);
  placeWren(348, 1);
  hud.toast.hidden = true;
  dialDigits = [1, 9, 1, 1];
  openDial();
  setObjective(hud, OBJECTIVES.vault);
}

function shotEnding() {
  const f = state.flags;
  f.vaultOpen = true;
  f.seedTaken = true;
  f.moonvineWatered = true;
  f.bellRungAt = nowSeconds();
  f.keyTaken = true;
  state.room = "conservatory";
  placeWren(860, -1);
  state.roomsVisited = new Set(["conservatory", "shed", "vault"]);
  state.memory.trust = 7;
  state.memory.bell = 3;
  state.memory.wrongGuesses = 2;
  state.memory.learnedPairs.add("combination>vault-door");
  state.hotspotsFound = new Set(["moonvine", "rain-barrel", "garden-bell", "watering-can", "maren", "drawer", "valve", "sundial", "vault-door"]);
  giveItem(state.inventory, "ember-seed");
  giveItem(state.inventory, "journal-page");
  bookEntry(state.memory, "Vault opened with the year 1911.");
  bookEntry(state.memory, "The Ember Seed given to Maren. The house blooms.");
  hud.toast.hidden = true;
  showEnding("ending-bloom");
}

const SHOT_STATES = {
  cover: shotCover,
  dialogue: shotDialogue,
  vault: shotVault,
  ending: shotEnding,
};

function applyShot(shot) {
  startGame();
  const setup = SHOT_STATES[shot];
  if (setup) setup();
  refreshAll();
}

const shotParam = new URLSearchParams(window.location.search).get("shot");
if (shotParam) applyShot(shotParam);
else refreshAll();

requestAnimationFrame(frame);
