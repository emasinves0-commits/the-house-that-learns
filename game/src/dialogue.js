// dialogue.js — the two people who remember. Maren Cobb has kept this
// house for forty years and counts everything Wren does: guesses, idle
// bells, kindnesses done the story's way. Her lines change with the
// ledger, so talking to her twice is never the same conversation. Silas
// Vane only steps out of the dark once the Ember Seed is in Wren's
// pocket — and the house has already told him how she got it.

function marenSays(text, choices) {
  return { speaker: "Maren Cobb", text, choices };
}

export function marenOpening(state) {
  const m = state.memory;
  const f = state.flags;

  if (f.moonvineBloomed && !f.marenSawBloom) {
    return marenSays(
      "Well now. The moonvine opened for you. Rainwater first, then the bell — Ada's order, kept to the letter. The house thinks better of you tonight.",
      [
        { label: "What was hiding in its pot?", goto: "bloom-pot" },
        { label: "Leave her to her dusting", goto: "close" },
      ],
    );
  }

  if (m.wrongGuesses >= 3 && !f.marenScolded) {
    return marenSays(
      `I counted ${m.wrongGuesses} guesses, Wren. So did the house — it writes them in its book, same as me. Try listening to the story of this place instead of shaking every handle.`,
      [
        { label: "What story should I listen to?", goto: "story" },
        { label: "Sorry, Maren.", goto: "close" },
      ],
    );
  }

  if (f.bellRungIdle >= 2 && !f.marenBellComment) {
    return marenSays(
      "That bell is no toy, Wren. Ada rang it for the moonvine and the house still pricks up its ears at the sound. Ring it with a reason, or leave it be.",
      [
        { label: "Tell me about the moonvine", goto: "moonvine" },
        { label: "Understood.", goto: "close" },
      ],
    );
  }

  return marenSays(
    f.metMaren
      ? "Back again. Mind the book, Wren — every guess you make goes into it. What do you need?"
      : "Wren Halloway, home at last. Maren Cobb, forty years in this house, and it keeps me as much as I keep it. Guess carefully here: the house remembers, and so do I.",
    [
      { label: "How do I open the seed vault?", goto: "vault" },
      { label: "Tell me about the moonvine", goto: "moonvine" },
      { label: "You look like you've lost something", goto: "thimble" },
      { label: "Leave her to her dusting", goto: "close" },
    ],
  );
}

export function marenNode(state, node) {
  const f = state.flags;
  switch (node) {
    case "vault":
      return marenSays(
        "Ada's vault opens on the year she first planted — carved where the sun tells time, in the vault room itself. But that door's lock freezes every winter. The boiler's steam pipe runs behind it: oil the valve, turn it, and the steam does the rest. The oil sits in her shed drawer. Locked, mind you.",
        [
          { label: "Why is the drawer locked?", goto: "drawer" },
          { label: "Thank you, Maren.", goto: "close" },
        ],
      );
    case "drawer":
      return marenSays(
        "Because I locked it myself, the winter Ada died. The key hangs on my thimble chain — and my silver thimble went missing in the conservatory last Tuesday. Bring it home and the drawer is yours.",
        [
          { label: "Where did you lose it?", goto: "thimble" },
          { label: "I'll find it.", goto: "close" },
        ],
      );
    case "thimble":
      f.thimbleMentioned = true;
      return marenSays(
        "Watering the ferns, that's where. It slipped off my finger — I heard it tick against tin. The watering can, Wren. Peer into its spout, if your eyes are younger than mine.",
        [{ label: "I'll look right now.", goto: "close" }],
      );
    case "moonvine":
      return marenSays(
        "Ada's moonvine opens only for rainwater — tap water makes it sulk — and only when the bell rings over it. She tucked things into that pot whenever the flowers opened. Gardeners' secrets, she called them.",
        [{ label: "Rainwater, then the bell. Got it.", goto: "close" }],
      );
    case "bloom-pot":
      f.marenSawBloom = true;
      return marenSays(
        "A brass key, I'd wager — Ada hid the vault-room key in there the year the frost came. Take it. And Wren… the house has written down that you solved it her way. That counts for more than you know.",
        [{ label: "I'll make it count.", goto: "close" }],
      );
    case "story":
      return marenSays(
        "The story runs like this: rainwater before the bell. A lost thimble before a locked drawer. Oil before steam, steam before the frozen lock. And the year Ada planted, carved where the sun tells time. Keep that order and the house opens like a book.",
        [{ label: "In that order. Thank you.", goto: "close" }],
      );
    default:
      return null;
  }
}

export function silasArrival(state) {
  const m = state.memory;
  const remembered = m.wrongGuesses > 0
    ? ` Though the house tells me you guessed ${m.wrongGuesses} time${m.wrongGuesses === 1 ? "" : "s"} on the way. It keeps a book, you know.`
    : " And you never guessed once. The house approves — I can feel it.";
  return {
    speaker: "Silas Vane",
    text: `So the Ember Seed is real after all. Silas Vane, Vane & Daughter Nurseries. I'll pay £4,000 for it, Wren — enough to keep this roof standing.${remembered} Or hand it to Maren, and watch it bloom into nothing but flowers.`,
    choices: [
      { label: "The seed stays with the house. (Give it to Maren)", goto: "ending-bloom" },
      { label: "£4,000 keeps the roof on. (Sell to Silas)", goto: "ending-sell" },
    ],
  };
}

export const ENDINGS = {
  "ending-bloom": {
    title: "THE HOUSE BLOOMS",
    text: "Maren sets the Ember Seed into the earth where Ada's first seed went down, and by the next bell the moonvine is flowering out of season, every window in the house lit. The book gains one last line: \"She solved it the story's way.\" Silas Vane leaves with empty pockets and a cutting Maren pressed on him — \"for your daughter,\" she says. Halloway House keeps its seed, and its keeper.",
  },
  "ending-sell": {
    title: "THE HOUSE FORGETS YOU",
    text: "Silas Vane's £4,000 mends the roof, the boiler and the glass. It does not mend the quiet. The moonvine stops opening. Doors that swung for you need a shoulder now. Maren dusts without a word, and the book's new last line reads: \"She guessed with her purse.\" Somewhere else, under someone else's name, the seed flowers.",
  },
};
