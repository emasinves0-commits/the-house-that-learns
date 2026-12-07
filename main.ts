// THE HOUSE THAT LEARNS — hand-in program for make.fun's
// best-point-and-click-game-20261206-2000.
//
// The game is the static site under game/: a point-and-click mystery in
// which every wrong guess teaches the house to hide the right answer
// deeper (suspicion rises, the pairing is learned, a thrice-guessed
// hotspot locks until the next bell). This program is only the courier:
// it copies game/ and screenshots/ into the output directory and writes
// dossier.json with the vendored make.fun library, so the judge reads
// exactly the screenshots and source outline we shipped.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts  (then open http://localhost:8080)

import { chmodSync, copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const hallowayRepoDir = fileURLToPath(new URL(".", import.meta.url));
const ledgerOutputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps: the dossier text budget shapes the bytes, the rest
// refuse an entry the scorer would refuse (screenshot count and size,
// game file count and total size), so a local run fails loudly before
// submission instead of silently at grading.
const houseCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function carryTheHouseIn(): void {
  mkdirSync(ledgerOutputDir, { recursive: true });
  cpSync(join(hallowayRepoDir, "game"), join(ledgerOutputDir, "game"), { recursive: true });
  mkdirSync(join(ledgerOutputDir, "screenshots"), { recursive: true });
  // Only the four shots named in shots.json ride along: the dossier caps
  // screenshots at 4, so a stale render left in screenshots/ must never
  // be able to refuse the whole hand-in.
  const shotsDir = join(hallowayRepoDir, "screenshots");
  const shotPlan = JSON.parse(readFileSync(join(hallowayRepoDir, "shots.json"), "utf8")) as { name: string }[];
  for (const shot of shotPlan) {
    const from = join(shotsDir, shot.name);
    if (existsSync(from)) copyFileSync(from, join(ledgerOutputDir, "screenshots", shot.name));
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
