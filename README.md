# THE HOUSE THAT LEARNS

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/emasinves0-commits/the-house-that-learns/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/emasinves0-commits/the-house-that-learns/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure about an old house that remembers every wrong
guess you make — and holds a grudge about some of them.

## The house rules

- Click a hotspot to look, take, talk, or travel.
- Click an inventory item, then click a target, to make a guess.
- A wrong guess is remembered. The house learns that pairing and will
  refuse it next time with a colder answer.
- Three wrong guesses on the same target lock it shut. Ring the hall
  bell to make the house forget its locks (never its lessons).
- The HUD always shows your wrong-guess count. Someone at the end is
  keeping score, and he will quote it back to you.

## The story

Rainwater wakes the bell. The bell wakes the moonvine. A returned
thimble opens the drawer, steam writes a year on the kitchen glass,
and the sundial in the garden only turns for 1911. Maren, who has
lived in the house longest, will hint at whatever you are missing.
Silas arrives when the vault opens.

Two endings: the bloom, and the quieter one where the house keeps
its secret.

## Play it

The game is static files under `game/` — open `game/index.html` in a
desktop browser, or run the bundled server:

```
node serve.ts
```

No build step, no network requests, no libraries. Every scene is
painted with canvas paths at runtime; every sound is a small
WebAudio tone.

## Layout

- `game/src/house-memory.js` — the grudge engine: learned pairings,
  strikes, locks, story flags.
- `game/src/puzzles.js` — which guesses the house accepts, and why.
- `game/src/scenes.js` — the painted rooms.
- `game/src/hotspots.js` — what can be clicked, where.
- `game/src/dialogue.js` — Maren's hints and Silas's verdict.
- `game/src/hud.js` — wrong-guess counter, toasts, dialogue box.
- `game/src/inventory.js` — the four things worth carrying.
- `game/src/character.js` — Wren, who walks where you point.
- `game/src/audio.js` — bell, thud, chime.
- `game/src/main.js` — input, rooms, the loop.
- `main.ts` — the hand-in program (copies `game/` + `screenshots/`,
  writes `dossier.json`).
