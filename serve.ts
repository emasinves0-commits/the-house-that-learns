// A tiny static server for playing THE HOUSE THAT LEARNS locally.
// Run: node serve.ts   (or: bun serve.ts)  then open http://127.0.0.1:8077
// It serves only the game/ directory and refuses to climb out of it.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME_DIR = join(dirname(fileURLToPath(import.meta.url)), 'game');
const PORT = 8077;

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer(async (req, res) => {
  const rawPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
  const wanted = rawPath === '/' ? '/index.html' : rawPath;
  const safePath = normalize(wanted).replace(/^(\.\.[/\\])+/, '');
  const filePath = join(GAME_DIR, safePath);
  if (!filePath.startsWith(GAME_DIR)) {
    res.writeHead(403).end('forbidden');
    return;
  }
  try {
    const body = await readFile(filePath);
    res.writeHead(200, {
      'content-type': MIME[extname(filePath)] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  process.stdout.write(`THE HOUSE THAT LEARNS at http://127.0.0.1:${PORT}\n`);
});
