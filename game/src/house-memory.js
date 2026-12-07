// house-memory.js — the mechanic that betrays itself. Every wrong guess is
// written into the house's ledger: suspicion rises, the pairing is learned,
// and a hotspot guessed at three times locks until the next bell. Brute-force
// clicking therefore makes the house harder, not easier — puzzles must be
// solved from the story, exactly as Maren warns.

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
  if (memory.book.length > 4) memory.book.pop();
}

export function isLocked(memory, hotspotId) {
  const until = memory.lockedUntilBell.get(hotspotId);
  return until !== undefined && memory.bell <= until;
}

// Returns a narration line for the consequence, or null for a clean solve.
export function recordWrongGuess(memory, itemId, hotspotId, hotspotName) {
  memory.wrongGuesses += 1;
  memory.suspicion += 1;
  const pair = `${itemId || "bare-hands"}>${hotspotId}`;
  const alreadyLearned = memory.learnedPairs.has(pair);
  memory.learnedPairs.add(pair);
  const strikes = (memory.hotspotStrikes.get(hotspotId) || 0) + 1;
  memory.hotspotStrikes.set(hotspotId, strikes);
  bookEntry(memory, `Wrong guess at the ${hotspotName}. The house writes it down.`);
  if (strikes >= 3 && !isLocked(memory, hotspotId)) {
    memory.lockedUntilBell.set(hotspotId, memory.bell);
    return `The house has learned this trick. The ${hotspotName} will not answer again until the next bell.`;
  }
  if (alreadyLearned) {
    return "The house remembers you tried exactly that. Somewhere, a floorboard ticks like a tongue.";
  }
  return "Nothing happens — but the house noticed. Suspicion rises.";
}

export function recordStorySolve(memory, text) {
  memory.trust += 1;
  if (memory.suspicion > 0) memory.suspicion -= 1;
  bookEntry(memory, text);
}

export function ringBell(memory) {
  memory.bell += 1;
  const unlocked = [];
  for (const [id, until] of memory.lockedUntilBell) {
    if (memory.bell > until) {
      memory.lockedUntilBell.delete(id);
      memory.hotspotStrikes.set(id, 0);
      unlocked.push(id);
    }
  }
  bookEntry(memory, "The bell rings. Locked things breathe again.");
  return unlocked;
}

export function memoryLedgerLine(memory) {
  return `Bell ${memory.bell} · Trust ${memory.trust} · Suspicion ${memory.suspicion} · ` +
    `Wrong guesses ${memory.wrongGuesses} · Learned pairs ${memory.learnedPairs.size}`;
}
