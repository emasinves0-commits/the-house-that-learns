// THE HOUSE THAT LEARNS — hand-in program for the point-and-click bounty.
//
// The grader runs this file with its working directory at the filesystem
// root and the repository mounted read-only, so every path below is
// resolved from this file's own location, never from the process cwd.
// The program copies the game's static tree and its screenshots into the
// output directory and then asks the vendored make.fun library to build
// the dossier the judge reads. Nothing here touches the network.

import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The caps the scorer itself passes to buildDossier, mirrored here so the
// dossier we write is byte-for-byte the dossier the gate rebuilds.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

// Files the hand-in is meaningless without. If any of these is missing the
// build is broken and we say so loudly instead of shipping a husk.
const REQUIRED_PATHS = [
  'game/index.html',
  'game/styles.css',
  'game/src/main.js',
  'screenshots/1-start.png',
  'screenshots/2-play.png',
  'screenshots/3-end.png',
] as const;

// The gate accepts three or four screenshots; this entry ships three,
// and the first by name is the cover the judge sees largest.
const EXPECTED_SCREENSHOT_COUNT = 3;

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  throw new Error(`house-that-learns hand-in: ${message}`);
}

function requirePath(relativePath: string): string {
  const absolute = join(repoRoot, relativePath);
  if (!existsSync(absolute)) fail(`missing ${relativePath}`);
  return absolute;
}

function copyTree(sourceName: string): void {
  const source = requirePath(sourceName);
  const destination = join(outputDir, sourceName);
  cpSync(source, destination, { recursive: true, force: true });
}

function main(): void {
  for (const required of REQUIRED_PATHS) requirePath(required);
  const shotCount = REQUIRED_PATHS.filter((p) => p.startsWith('screenshots/')).length;
  if (shotCount !== EXPECTED_SCREENSHOT_COUNT) {
    fail(`expected ${EXPECTED_SCREENSHOT_COUNT} screenshots, manifest lists ${shotCount}`);
  }

  mkdirSync(outputDir, { recursive: true });
  copyTree('game');
  copyTree('screenshots');

  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);

  process.stdout.write(
    `handed in: game/ + screenshots/ -> ${outputDir}, dossier ${dossier.length} bytes\n`,
  );
}

main();
