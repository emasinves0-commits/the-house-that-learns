// house-memory.js — the grudge engine.
//
// The house keeps three kinds of memory:
//   1. learned pairings — every (item, target) guess that was wrong once
//      is refused forever after, with a colder toast;
//   2. strikes — three wrong guesses against the same target lock it
//      until somebody rings the hall bell;
//   3. story flags — what the house has already given up (the vine
//      bloomed, the drawer opened, the steam rose, the year turned).
// The bell clears locks and strikes. It never clears lessons.

export const STRIKES_TO_LOCK = 3;

export function createHouseState() {
  return {
    room: 'cover',
    inventory: [],
    selectedItem: null,
    wrongGuesses: 0,
    learnedPairings: new Set(),
    strikesByTarget: new Map(),
    lockedTargets: new Set(),
    flags: {
      bellRung: false,
      vineOpen: false,
      drawerOpen: false,
      steamRisen: false,
      yearKnown: false,
      sundialSet: false,
      vaultOpen: false,
      ending: null,
    },
    dialogue: null,
    toast: null,
    toastUntil: 0,
    startedAt: Date.now(),
  };
}

export function pairingKey(itemId, targetId) {
  return `${itemId}>${targetId}`;
}

export function hasFlag(state, flag) {
  return Boolean(state.flags[flag]);
}

export function setFlag(state, flag, value = true) {
  state.flags[flag] = value;
}

export function isLocked(state, targetId) {
  return state.lockedTargets.has(targetId);
}

// Records one wrong guess. Returns what the house did about it:
//   { alreadyLearned } — this exact pairing was refused before;
//   { strikes }        — wrong guesses now standing against the target;
//   { justLocked }     — this guess was the one that shut the target.
export function recordWrongGuess(state, itemId, targetId) {
  const key = pairingKey(itemId, targetId);
  if (state.learnedPairings.has(key)) {
    return { alreadyLearned: true, strikes: state.strikesByTarget.get(targetId) ?? 0, justLocked: false };
  }
  state.learnedPairings.add(key);
  state.wrongGuesses += 1;
  const strikes = (state.strikesByTarget.get(targetId) ?? 0) + 1;
  state.strikesByTarget.set(targetId, strikes);
  const justLocked = strikes >= STRIKES_TO_LOCK && !state.lockedTargets.has(targetId);
  if (justLocked) state.lockedTargets.add(targetId);
  return { alreadyLearned: false, strikes, justLocked };
}

// The bell is the house's one act of mercy: every lock opens and every
// strike is forgiven. Learned pairings stay learned.
export function ringBell(state) {
  const forgave = state.lockedTargets.size;
  state.lockedTargets.clear();
  state.strikesByTarget.clear();
  state.flags.bellRung = true;
  return forgave;
}

export function showToast(state, text, now, holdMs = 2600) {
  state.toast = text;
  state.toastUntil = now + holdMs;
}

export function speak(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function clearDialogue(state) {
  state.dialogue = null;
}
