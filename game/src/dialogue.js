// dialogue.js — what the house's people say.
//
// Maren has lived here longest and hints at exactly the thing you are
// missing, in story order. Silas arrives at the vault and quotes your
// wrong-guess count back to you — the house told him. The toast lines
// are the house's own voice: patient the first time, colder once a
// pairing has been learned, and shut entirely when a target locks.

export function marenHint(state) {
  const f = state.flags;
  if (!f.vineOpen) {
    return 'The bell has not rung in years, Wren. It wants rainwater first — the garden barrel still catches it. Pour, then pull.';
  }
  if (!f.drawerOpen) {
    return 'You heard the vine open. Good. Now my thimble — it is on the desk where I left it in 1911. Give it back to the drawer.';
  }
  if (!f.steamRisen) {
    return 'The drawer kept my note, did it not? The kitchen stove is cold. Lamp oil, a little patience, and steam will write on the glass.';
  }
  if (!f.sundialSet) {
    return 'Steam told you the year. The sundial in the garden turns for one year only — set it, and the vault path will remember itself.';
  }
  if (!f.vaultOpen) {
    return 'The brass key was hiding in my plant pot all along. The vault door is below the garden. Silas is already on his way.';
  }
  return 'You opened it. Whatever he says about your guessing, Wren — you still opened it.';
}

export function silasVerdict(state) {
  const n = state.wrongGuesses;
  const times = n === 1 ? '1 time' : `${n} times`;
  if (n === 0) {
    return 'You guessed 0 times. The house had nothing to teach you. It is almost disappointed.';
  }
  if (n <= 3) {
    return `You guessed ${times}. The house learned ${times}, and still you found the way. Careful hands, Wren.`;
  }
  return `You guessed ${times}. The house learned every one. It will be telling this story for years.`;
}

export const HOUSE_LINES = {
  learned: (itemName, targetName) =>
    `The house has already learned ${itemName} on the ${targetName}. It will not be taught twice.`,
  wrong: (strikes) =>
    strikes >= 2
      ? 'The house writes that down. One more mistake here and it shuts.'
      : 'The house writes that down.',
  locked: (targetName) =>
    `The ${targetName} is shut. The house is done guessing with you — ring the bell.`,
  stillLocked: (targetName) =>
    `Shut. The ${targetName} stays shut until the bell rings.`,
  bellForgives: (count) =>
    count > 0
      ? 'The bell rings. Somewhere, locks forget themselves.'
      : 'The bell rings. The house listens, and forgives nothing it needed to.',
};
