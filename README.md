# THE HOUSE THAT LEARNS — a point-and-click mystery where every wrong guess teaches the house to hide the right answer deeper: 3 rooms, 9 hotspots, 2 endings, 1 remembering housekeeper

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/emasinves0-commits/the-house-that-learns/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/emasinves0-commits/the-house-that-learns/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Wren Halloway returns to her grandmother Ada's glass conservatory at Vesper Point to claim the Ember Seed from the seed vault — before Silas Vane of Vane & Daughter Nurseries buys the house. But Halloway House keeps a book. **Every wrong guess is written down**: suspicion rises, the pairing is learned, and a hotspot guessed at three times locks until the next bell. Brute-forcing every item on every hotspot literally makes the house harder. The only way through is the story's order, as housekeeper **Maren Cobb** tells it — she remembers everything you do, and says so.

## The story's order (the only solution)

1. **Rainwater before the bell** — fill the rain jar at the barrel, water the moonvine, then ring the garden bell. It blooms, and Ada's brass key glints in its pot.
2. **A lost thimble before a locked drawer** — Maren lost her silver thimble in the watering can's spout. Return it and she unlocks Ada's drawer: an oil can and a journal page.
3. **Oil before steam, steam before the frozen lock** — oil the rusty boiler valve, turn it, and the steam thaws the vault door's lock for the brass key.
4. **The year Ada planted** — carved where the sun tells time: the sundial reads **1911**. Four brass wheels, one story — guess wrong three times and the house locks the dial until the next bell.
5. **Two endings** — give the Ember Seed to Maren and the house blooms, or sell it to Silas for £4,000 and the house forgets you.

## What the HUD shows

The ledger bar is the game's memory, readable at a glance: **Bell · Trust · Suspicion · Wrong Guesses · Learned Pairs · Rooms 1/3 · Hotspots 0/9 · Endings 2** — plus the current objective and *Today's Book*, the house's running record of what you did.

## Play

- Mouse: click to walk, click a hotspot to use it. The cursor always says what answers back ("Use Rain Jar on Moonvine").
- Verbs: Look / Use / Talk / Take. Click an inventory object to select it, then click its target.
- Keyboard: WASD or arrows to walk, E to interact with the nearest hotspot, Tab to cycle hotspots, 1–4 for verbs, Esc to close dialogue.
- Walking and using answer at once; the bell resets anything the house has locked.

## Run it

Static files, no build step, no network requests:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in check (writes `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game in a browser (`shots.json` lists the `?shot=` states used: cover, dialogue, shed, vault — the conservatory with the house's vine-lock on the rain barrel, Maren counting Wren's guesses, the potting shed's steam-thawed chain, and Silas naming his price before the open vault).

## Structure

- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output and writes `dossier.json` via `vendor/makefun-game.ts`.
- `game/index.html` + `game/styles.css` — the ledger HUD frame around the stage.
- `game/src/main.js` — boot, frame loop, input routing, dialogue and vault-dial UI.
- `game/src/scenes.js` — the three painted rooms (conservatory, potting shed, seed vault).
- `game/src/character.js` — Wren, Maren and Silas, drawn to read by silhouette.
- `game/src/hotspots.js` — the nine story hotspots and the cursor's verb labels.
- `game/src/house-memory.js` — the self-betraying mechanic: suspicion, learned pairs, locks, Today's Book.
- `game/src/dialogue.js` — Maren's remembering dialogue and Silas's arrival; both endings.
- `game/src/puzzles.js` — the story-order puzzle chain and every interaction's consequence.
- `game/src/inventory.js` — carried objects and their painted icons.
- `game/src/hud.js` — ledger bar, objective line, toast narration.
- `game/src/audio.js` — generated WebAudio sounds (bell, chimes, steam), no audio files.

Original idea, art, sounds and names. MIT licensed. Entered in make.fun's [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
