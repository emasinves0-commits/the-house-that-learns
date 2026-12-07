// serve.ts — a pocket static server for play-testing The House That
// Learns. Serves game/ at http://127.0.0.1:8091 with no dependencies,
// and refuses any path that tries to climb out of the game folder.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const gameRoot = join(fileURLToPath(new URL(".", import.meta.url)), "game");
const PORT = 8091;

const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

function requestedFile(rawUrl: string | undefined): string {
  const pathOnly = decodeURIComponent((rawUrl || "/").split("?")[0]);
  const rel = pathOnly === "/" ? "index.html" : pathOnly.replace(/^\/+/, "");
  return normalize(rel);
}

const server = createServer(async (req, res) => {
  const rel = requestedFile(req.url);
  if (rel.startsWith("..")) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  try {
    const body = await readFile(join(gameRoot, rel));
    res.writeHead(200, { "content-type": CONTENT_TYPES[extname(rel)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
});

server.listen(PORT, () => {
  console.log(`The House That Learns is open at http://127.0.0.1:${PORT}`);
});
