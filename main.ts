// THE HOUSE THAT LEARNS — the hand-in program for make.fun's
// best-point-and-click-game-20261206-2000.
//
// The game itself is the static site under game/: a point-and-click
// mystery where every wrong guess teaches the house to hide the right
// answer deeper. This program is only the courier. It carries game/ and
// screenshots/ into the output directory and writes dossier.json with
// the vendored make.fun library, so the judge reads exactly the
// screenshots and source outline that were shipped.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts  (then open http://127.0.0.1:8091)

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const hallowayRepoDir = fileURLToPath(new URL(".", import.meta.url));
const ledgerOutputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps, mirrored so a local run refuses loudly what the
// grader would refuse silently: the dossier text budget shapes the
// bytes, and the screenshot and game-size caps guard the rest.
const houseCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function carryTheHouseIn(): void {
  const gameDir = join(hallowayRepoDir, "game");
  if (!existsSync(gameDir)) {
    // A hand-in without the house in it is worse than none: say so and
    // stop, rather than writing a dossier for an empty output.
    console.error("main.ts: game/ is missing next to main.ts — nothing to hand in.");
    process.exitCode = 1;
    return;
  }
  mkdirSync(ledgerOutputDir, { recursive: true });
  cpSync(gameDir, join(ledgerOutputDir, "game"), { recursive: true });
  mkdirSync(join(ledgerOutputDir, "screenshots"), { recursive: true });
  const shotsDir = join(hallowayRepoDir, "screenshots");
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(ledgerOutputDir, "screenshots"), { recursive: true });
  }
}

function signTodaysBook(): void {
  try {
    const dossierPath = join(ledgerOutputDir, "dossier.json");
    writeFileSync(dossierPath, buildDossier(ledgerOutputDir, houseCaps));
    chmodSync(dossierPath, 0o644);
    console.log("dossier.json written: The House That Learns is ready to hand in.");
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error("Fix the refusal above and run again — the grader keeps its own run's output from you.");
    process.exitCode = 1;
  }
}

carryTheHouseIn();
signTodaysBook();
