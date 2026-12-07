// puzzles.js — which guesses the house accepts, and what plain clicks do.
//
// The story is a chain, and every link is a sentence the house already
// knows: rainwater wakes the bell, the bell wakes the moonvine, a
// returned thimble opens the drawer, oil makes the stove write a year
// in steam, the sundial turns for 1911, and the brass key from the
// plant pot opens the vault. Guesses outside the chain are wrong, and
// the house remembers them (see house-memory.js).

import {
  hasFlag,
  isLocked,
  pairingKey,
  recordWrongGuess,
  ringBell,
  setFlag,
} from './house-memory.js';
import { ITEM_DEFS, giveItem, hasItem, takeItem } from './inventory.js';
import { HOUSE_LINES, marenHint, silasVerdict } from './dialogue.js';

const YEARS = [1908, 1909, 1910, 1911, 1912, 1913, 1914];
let sundialYearIndex = 0;

export function currentSundialYear() {
  return YEARS[sundialYearIndex];
}

function itemName(itemId) {
  return ITEM_DEFS[itemId]?.name ?? itemId;
}

// The four guesses the house was built to accept. Each returns the
// outcome main.js should present: a toast line, an optional dialogue,
// and the sound to play.
const SOLUTIONS = {
  'rainwater>bell': (state) => {
    takeItem(state, 'rainwater');
    ringBell(state);
    setFlag(state, 'vineOpen');
    return {
      sound: 'bell',
      toast: 'You pour the rainwater over the bell and pull. It rings like it was only ever sleeping.',
      dialogue: { speaker: 'The House', text: 'Somewhere above the hall, the moonvine opens its white flowers. The pot beneath it shifts, as if something inside it woke up too.' },
    };
  },
  'thimble>drawer': (state) => {
    takeItem(state, 'thimble');
    setFlag(state, 'drawerOpen');
    return {
      sound: 'unlock',
      toast: 'The thimble settles into the drawer’s worn hollow. The drawer sighs open.',
      dialogue: { speaker: 'Maren’s Note', text: '"If you are reading this, the vine bloomed. The stove remembers the year. Ask it with steam. — M., 1911"' },
    };
  },
  'oil>stove': (state) => {
    takeItem(state, 'oil');
    setFlag(state, 'steamRisen');
    setFlag(state, 'yearKnown');
    return {
      sound: 'chime',
      toast: 'Oil catches, the kettle breathes, and steam fogs the kitchen glass.',
      dialogue: { speaker: 'The Window', text: 'In the condensation, a finger has written four numbers, backwards, the way you write for someone outside: 1 9 1 1.' },
    };
  },
  'brasskey>vaultdoor': (state) => {
    setFlag(state, 'vaultOpen');
    setFlag(state, 'ending', 'bloom');
    return {
      sound: 'unlock',
      toast: 'The brass key turns like it was oiled yesterday.',
      dialogue: { speaker: 'Silas', text: silasVerdict(state) },
    };
  },
};

export function isSolution(itemId, targetId) {
  return Object.prototype.hasOwnProperty.call(SOLUTIONS, pairingKey(itemId, targetId));
}

// One guess: item on target. Locked targets refuse everything except
// the bell's mercy; learned pairings get the cold toast; fresh wrong
// guesses cost a strike; the chain's four answers open the story.
export function tryGuess(state, itemId, target) {
  const targetId = target.id;
  if (isLocked(state, targetId)) {
    return { kind: 'locked', sound: 'thud', toast: HOUSE_LINES.stillLocked(target.label.replace(/^the /, '')) };
  }
  const solution = SOLUTIONS[pairingKey(itemId, targetId)];
  if (solution) {
    return { kind: 'correct', ...solution(state) };
  }
  const result = recordWrongGuess(state, itemId, targetId);
  if (result.alreadyLearned) {
    return {
      kind: 'learned',
      sound: 'thud',
      toast: HOUSE_LINES.learned(itemName(itemId), target.label.replace(/^the /, '')),
    };
  }
  if (result.justLocked) {
    return {
      kind: 'wrong',
      sound: 'thud',
      toast: HOUSE_LINES.locked(target.label.replace(/^the /, '')),
    };
  }
  return { kind: 'wrong', sound: 'thud', toast: HOUSE_LINES.wrong(result.strikes) };
}

const EXAMINES = {
  'cover-bell': () => ({ toast: 'A hall bell, green with age. It looks thirsty, somehow.' }),
  'cover-pot': () => ({ toast: 'A heavy plant pot. Something in the soil glints, too deep to reach.' }),
  vine: (state) => ({
    toast: hasFlag(state, 'vineOpen')
      ? 'The moonvine is open, white flowers turned toward the bell.'
      : 'A moonvine, shut tight. It is waiting for a sound only the bell makes.',
  }),
  window: (state) => ({
    toast: hasFlag(state, 'steamRisen')
      ? 'The glass still holds four numbers: 1911, written for someone outside.'
      : 'Cold glass, garden beyond it. Nothing written yet.',
  }),
  kettle: (state) => ({
    toast: hasFlag(state, 'steamRisen')
      ? 'The kettle is warm and smug. It did its one job beautifully.'
      : 'An empty kettle on a cold stove. It wants oil before it wants water.',
  }),
  walkaway: (state) => {
    setFlag(state, 'ending', 'quiet');
    return {
      sound: 'click',
      toast: 'You walk back up the path. The house does not stop you.',
      dialogue: { speaker: 'The House', text: `The vault keeps its secret, and the house keeps its tally: ${state.wrongGuesses} wrong ${state.wrongGuesses === 1 ? 'guess' : 'guesses'}, learned by heart. Some doors are only ever opened by leaving them shut.` },
    };
  },
};

// A plain click (no item selected). Travel and takes are reported back
// to main.js, which owns room changes and the walking.
export function interact(state, hotspot) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'cover-maren':
    case 'maren':
      return { sound: 'click', dialogue: { speaker: 'Maren', text: marenHint(state) } };
    case 'cover-door':
      return { sound: 'click', travel: 'hall', toast: 'You step inside. The house notices. It always notices.' };
    case 'door-kitchen':
      return { sound: 'click', travel: 'kitchen' };
    case 'door-garden':
      return { sound: 'click', travel: 'garden' };
    case 'door-hall-k':
    case 'door-hall-g':
      return { sound: 'click', travel: 'hall' };
    case 'path-vault':
      return f.sundialSet
        ? { sound: 'click', travel: 'vault', toast: 'The thorns have folded back. The path remembers being a path.' }
        : { sound: 'thud', toast: 'Thorns, thick as a fence. The sundial decides who passes.' };
    case 'bell': {
      const forgave = ringBell(state);
      return { sound: 'bell', toast: HOUSE_LINES.bellForgives(forgave) };
    }
    case 'thimble-desk':
      giveItem(state, 'thimble');
      return { sound: 'chime', toast: 'Taken: the silver thimble, still warm from a hand long gone.' };
    case 'oil-shelf':
      giveItem(state, 'oil');
      return { sound: 'chime', toast: 'Taken: the lamp oil. The stove will know what to do.' };
    case 'barrel':
      giveItem(state, 'rainwater');
      return { sound: 'chime', toast: 'Taken: a jar of rainwater, cold and patient.' };
    case 'pot':
      if (!f.vineOpen) {
        return { sound: 'click', toast: 'Something glints in the soil, but the roots hold it fast. The vine must open first.' };
      }
      if (!hasItem(state, 'brasskey') && !f.vaultOpen) {
        giveItem(state, 'brasskey');
        return { sound: 'chime', toast: 'The loosened roots give up a brass key. The pot kept it safe for years.' };
      }
      return { sound: 'click', toast: 'Just soil and white flowers now. The pot has given what it had.' };
    case 'drawer':
      return {
        sound: 'click',
        toast: f.drawerOpen
          ? 'The drawer stands open. Maren’s note is still there, in case you forget.'
          : 'A drawer with a thimble-shaped hollow worn into its face. It is missing something small and silver.',
      };
    case 'stove':
      return {
        sound: 'click',
        toast: f.steamRisen
          ? 'The stove ticks as it cools. The year is written; its work is done.'
          : 'A cold stove with an empty oil reservoir. It is one guess away from steam.',
      };
    case 'sundial': {
      sundialYearIndex = (sundialYearIndex + 1) % YEARS.length;
      const year = currentSundialYear();
      if (year === 1911 && f.yearKnown && !f.sundialSet) {
        setFlag(state, 'sundialSet');
        return {
          sound: 'unlock',
          toast: '1911. The sundial’s shadow falls across the thorns, and the thorns fold back.',
          dialogue: { speaker: 'The Garden', text: 'The vault path is open. Below the garden, a door is waiting for a brass key — and someone is already walking toward it.' },
        };
      }
      if (year === 1911 && !f.yearKnown) {
        return { sound: 'click', toast: 'The dial rests on 1911. It feels important, but the house has not told you why yet.' };
      }
      return { sound: 'click', toast: `The sundial turns to ${year}. The shadow points at nothing in particular.` };
    }
    case 'vaultdoor':
      return f.vaultOpen
        ? { sound: 'click', toast: 'The vault stands open, full of moonlight and old paper.' }
        : { sound: 'click', toast: 'A round vault door with one brass keyhole. It has been patient longer than you have been alive.' };
    default: {
      const examine = EXAMINES[hotspot.id];
      if (examine) return { sound: 'click', ...examine(state) };
      return { sound: 'click', toast: `You look at ${hotspot.label}. The house looks back.` };
    }
  }
}
