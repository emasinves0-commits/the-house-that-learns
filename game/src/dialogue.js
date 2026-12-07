// dialogue.js — Maren Cobb remembers everything Wren does, and her lines
// prove it: she comments on wrong guesses, idle bell-ringing, and trust
// earned from solving things the story's way. Silas Vane arrives only when
// the Ember Seed is in Wren's hands.

export function marenOpening(state) {
  const m = state.memory;
  const f = state.flags;
  if (f.moonvineBloomed && !f.marenSawBloom) {
    return {
      speaker: "Maren Cobb",
      text: "Well. The moonvine bloomed for you. Rainwater and the bell, in that order — Ada's way. The house likes you a little better now.",
      choices: [{ label: "What was in its pot?", goto: "bloom-pot" }, { label: "Leave her to her dusting", goto: "close" }],
    };
  }
  if (m.wrongGuesses >= 3 && !f.marenScolded) {
    return {
      speaker: "Maren Cobb",
      text: `I counted ${m.wrongGuesses} guesses, Wren. So did the house — it writes them in its book, same as me. Try listening to the story of this place instead of shaking every handle.`,
      choices: [{ label: "What story should I listen to?", goto: "story" }, { label: "Sorry, Maren.", goto: "close" }],
    };
  }
  if (f.bellRungIdle >= 2 && !f.marenBellComment) {
    return {
      speaker: "Maren Cobb",
      text: "That bell is not a toy. Ada rang it for the moonvine, and the house still listens for it. Ring it with a reason, or not at all.",
      choices: [{ label: "Tell me about the moonvine", goto: "moonvine" }, { label: "Understood.", goto: "close" }],
    };
  }
  return {
    speaker: "Maren Cobb",
    text: f.metMaren
      ? "Back again. The house keeps its book, Wren — every guess you make goes in it. What do you need?"
      : "Wren Halloway, back at last. I'm Maren Cobb — forty years I've kept this house, and it keeps me. Mind how you guess here: the house remembers, and so do I.",
    choices: [
      { label: "How do I open the seed vault?", goto: "vault" },
      { label: "Tell me about the moonvine", goto: "moonvine" },
      { label: "You look like you've lost something", goto: "thimble" },
      { label: "Leave her to her dusting", goto: "close" },
    ],
  };
}

export function marenNode(state, node) {
  const f = state.flags;
  switch (node) {
    case "vault":
      return {
        speaker: "Maren Cobb",
        text: "Ada's vault opens to the year she first planted — she carved it where the sun tells time, in the vault room itself. But the vault door's lock freezes every winter. The boiler's steam pipe runs behind it. Oil the valve, turn it, and the steam does the rest. Her drawer in the shed holds the oil — and it's locked.",
        choices: [{ label: "Why is the drawer locked?", goto: "drawer" }, { label: "Thank you, Maren.", goto: "close" }],
      };
    case "drawer":
      return {
        speaker: "Maren Cobb",
        text: "Because I locked it, the winter Ada died. I keep the key on my thimble chain — and I lost my silver thimble somewhere in the conservatory last Tuesday. Bring it back and the drawer is yours.",
        choices: [{ label: "Where did you lose it?", goto: "thimble" }, { label: "I'll find it.", goto: "close" }],
      };
    case "thimble":
      f.thimbleMentioned = true;
      return {
        speaker: "Maren Cobb",
        text: "I was watering the ferns. It slipped off — I heard it tick against tin. The watering can, Wren. Look in its spout, if your eyes are younger than mine.",
        choices: [{ label: "I'll look right now.", goto: "close" }],
      };
    case "moonvine":
      return {
        speaker: "Maren Cobb",
        text: "Ada's moonvine only blooms for rainwater — never tap water, it sulks — and only when the bell rings over it. She hid things in that pot when the flowers opened. Gardeners' secrets, she called them.",
        choices: [{ label: "Rainwater, then the bell. Got it.", goto: "close" }],
      };
    case "bloom-pot":
      f.marenSawBloom = true;
      return {
        speaker: "Maren Cobb",
        text: "A brass key, I'd wager — Ada hid the vault-room key there the year the frost came. Take it. And Wren… the house wrote down that you solved it her way. That counts for more than you know.",
        choices: [{ label: "I'll make it count.", goto: "close" }],
      };
    case "story":
      return {
        speaker: "Maren Cobb",
        text: "The story is this: rainwater before the bell. A lost thimble before a locked drawer. Oil before steam, steam before the frozen lock. And the year Ada planted, carved where the sun tells time. Solve in that order and the house opens like a book.",
        choices: [{ label: "In that order. Thank you.", goto: "close" }],
      };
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
    text: `So the Ember Seed exists. Silas Vane, Vane & Daughter Nurseries. I'll pay you £4,000 for it, Wren — enough to keep this house standing.${remembered} Or… give it to Maren, and watch it bloom into nothing but flowers.`,
    choices: [
      { label: "The seed stays with the house. (Give it to Maren)", goto: "ending-bloom" },
      { label: "£4,000 keeps the roof on. (Sell to Silas)", goto: "ending-sell" },
    ],
  };
}

export const ENDINGS = {
  "ending-bloom": {
    title: "THE HOUSE BLOOMS",
    text: "Maren plants the Ember Seed where Ada's first seed went into the earth, and by the next bell the moonvine is flowering out of season, every window lit. The house writes one last line in its book: \"She solved it the story's way.\" Silas Vane leaves with empty pockets and a cutting Maren pressed on him — \"for your daughter,\" she says. Halloway House keeps its seed, and its keeper.",
  },
  "ending-sell": {
    title: "THE HOUSE FORGETS YOU",
    text: "Silas Vane's £4,000 fixes the roof, the boiler, and the glass. It does not fix the quiet. The moonvine stops blooming. Doors that opened for you need shoulders now. Maren dusts without a word, and the house's book has a new last line: \"She guessed with her purse.\" The seed flowers somewhere else, for someone else's name.",
  },
};
