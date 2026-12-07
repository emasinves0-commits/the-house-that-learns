// house-memory.js — the ledger that makes this mystery betray its own
// player. Halloway House keeps score of every attempt: a wrong pairing
// raises suspicion, gets memorised as a learned pair, and a third strike
// on the same spot seals it until the garden bell rings again. Clicking
// everything on everything is therefore the slowest way through the
// house — the fiction punishes brute force, and the story's order is the
// only key that turns quietly.

const STRIKES_BEFORE_LOCK = 3;
const BOOK_LINES_KEPT = 4;

export function makeHouseMemory() {
  return {
    bell: 1,
    trust: 0,
    suspicion: 0,
    wrongGuesses: 0,
    learnedPairs: new Set(),
    hotspotStrikes: new Map(),
    lockedUntilBell: new Map(),
    book: [],
  };
}

export function bookEntry(memory, text) {
  memory.book.unshift(`<b>Bell ${memory.bell}</b> — ${text}`);
  while (memory.book.length > BOOK_LINES_KEPT) memory.book.pop();
}

export function isLocked(memory, hotspotId) {
  if (!memory.lockedUntilBell.has(hotspotId)) return false;
  return memory.bell <= memory.lockedUntilBell.get(hotspotId);
}

function pairKey(itemId, hotspotId) {
  return `${itemId || "bare-hands"}>${hotspotId}`;
}

// Writes a failed attempt into the ledger and hands back the narration
// line the player reads for it.
export function recordWrongGuess(memory, itemId, hotspotId, hotspotName) {
  memory.wrongGuesses += 1;
  memory.suspicion += 1;

  const key = pairKey(itemId, hotspotId);
  const seenBefore = memory.learnedPairs.has(key);
  memory.learnedPairs.add(key);

  const strikes = (memory.hotspotStrikes.get(hotspotId) || 0) + 1;
  memory.hotspotStrikes.set(hotspotId, strikes);

  bookEntry(memory, `Wrong guess at the ${hotspotName}. The house writes it down.`);

  if (strikes >= STRIKES_BEFORE_LOCK && !isLocked(memory, hotspotId)) {
    memory.lockedUntilBell.set(hotspotId, memory.bell);
    return `The house has learned this trick. The ${hotspotName} will not answer again until the next bell.`;
  }
  if (seenBefore) {
    return "The house remembers you tried exactly that. Somewhere, a floorboard ticks like a tongue.";
  }
  return "Nothing happens — but the house noticed. Suspicion rises.";
}

// A solve done the story's way: trust climbs, suspicion eases by one.
export function recordStorySolve(memory, text) {
  memory.trust += 1;
  if (memory.suspicion > 0) memory.suspicion -= 1;
  bookEntry(memory, text);
}

// The bell is the house's only reset: every lock set at or before the
// previous bell lifts, and its strike count is forgiven.
export function ringBell(memory) {
  memory.bell += 1;
  const lifted = [];
  for (const [id, until] of memory.lockedUntilBell) {
    if (memory.bell > until) {
      memory.lockedUntilBell.delete(id);
      memory.hotspotStrikes.set(id, 0);
      lifted.push(id);
    }
  }
  bookEntry(memory, "The bell rings. Locked things breathe again.");
  return lifted;
}

export function memoryLedgerLine(memory) {
  const parts = [
    `Bell ${memory.bell}`,
    `Trust ${memory.trust}`,
    `Suspicion ${memory.suspicion}`,
    `Wrong guesses ${memory.wrongGuesses}`,
    `Learned pairs ${memory.learnedPairs.size}`,
  ];
  return parts.join(" · ");
}
