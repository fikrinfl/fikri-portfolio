import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { extname, resolve, sep } from "node:path";
import { createAdminHandler } from "./admin-api";

const base = "/fikri-portfolio/";
const root = resolve("dist/client");
const mediaRoot = resolve("assets");
const origin = process.env.ADMIN_ORIGIN || "http://127.0.0.1:3000";
const handler = createAdminHandler({
  clientId: process.env.GITHUB_APP_CLIENT_ID,
  clientSecret: process.env.GITHUB_APP_CLIENT_SECRET,
  origin,
});
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

async function findFile(directory: string, path: string) {
  const file = resolve(directory, path);
  if (!file.startsWith(`${directory}${sep}`)) return null;
  try {
    return (await stat(file)).isFile() ? file : null;
  } catch {
    return null;
  }
}
async function serve(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405);
    res.end();
    return;
  }
  const pathname = new URL(req.url || "/", origin).pathname;
  if (pathname === "/") {
    res.writeHead(302, { Location: `${base}admin/` });
    res.end();
    return;
  }
  if (!pathname.startsWith(base)) {
    res.writeHead(404);
    res.end();
    return;
  }
  let relative: string;
  try {
    relative = decodeURIComponent(pathname.slice(base.length));
  } catch {
    res.writeHead(400);
    res.end();
    return;
  }
  if (relative === "" || relative === "admin" || relative === "admin/")
    relative = relative ? "admin/index.html" : "index.html";
  const file =
    (await findFile(root, relative)) ??
    (relative.startsWith("assets/")
      ? await findFile(mediaRoot, relative.slice(7))
      : null);
  if (!file) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, {
    "Content-Type": types[extname(file)] ?? "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control":
      extname(file) === ".html" ? "no-cache" : "public, max-age=3600",
  });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  createReadStream(file).pipe(res);
}

const port = Number(process.env.PORT ?? 3000);
createServer((req, res) => {
  void handler(req, res, () => {
    void serve(req, res).catch(() => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
  });
}).listen(port, process.env.ADMIN_HOST || "127.0.0.1");
