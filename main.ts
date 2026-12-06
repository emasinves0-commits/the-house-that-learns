// The House That Learns — hand-in program (Node 22, standard library only).
// The game itself is the static site under game/: a point-and-click mystery
// where every wrong guess teaches the house to hide the right answer deeper.
// This program copies game/ and screenshots/ beside it into the output
// directory and writes dossier.json with the vendored make.fun library, so
// the judge reads exactly the screenshots and source outline we shipped.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts  (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps: the dossier text budget shapes the bytes, the rest
// refuse an entry the scorer would refuse (screenshot count and size, game
// file count and total size), so a local run fails loudly before submission.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoDir, "game"), join(outputDir, "game"), { recursive: true });
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  const shots = join(repoDir, "screenshots");
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, "screenshots"), { recursive: true });
  }
}

function writeDossier(): void {
  try {
    writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, caps));
    console.log("dossier.json written: The House That Learns is ready to hand in.");
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error("Fix the refusal above and run again — the grader keeps its own run's output from you.");
    process.exitCode = 1;
  }
}

copyEntryTree();
writeDossier();
