// Local dev server: serves public/ and runs the api/ functions, so the AQI widget works without Vercel.
// Usage: npm run dev  (reads optional keys from .env)
import http from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "public");

// Minimal .env loader (KEY=value lines); real environment variables win.
try {
  for (const line of readFileSync(path.resolve(here, "..", ".env"), "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {
  /* no .env file */
}

const { default: aqi } = await import("../api/aqi.js");
const routes = { "/api/aqi": aqi };
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

const port = Number(process.env.PORT) || 8080;

http
  .createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (routes[url.pathname]) return routes[url.pathname](req, res);
    let p;
    try {
      p = decodeURIComponent(url.pathname);
    } catch {
      res.statusCode = 400;
      return res.end("Bad request");
    }
    if (p.endsWith("/")) p += "index.html";
    const file = path.resolve(root, `.${p}`);
    if (!file.startsWith(root + path.sep)) {
      res.statusCode = 403;
      return res.end("Forbidden");
    }
    try {
      const body = await readFile(file);
      res.setHeader("Content-Type", TYPES[path.extname(file)] ?? "application/octet-stream");
      res.end(body);
    } catch {
      res.statusCode = 404;
      res.end("Not found");
    }
  })
  .listen(port, "127.0.0.1", () => console.log(`EcoAlatau dev server: http://localhost:${port}`));
