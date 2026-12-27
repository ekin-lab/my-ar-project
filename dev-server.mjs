import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { POST as chatPost } from "./api/chat.js";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT) || 3000;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mind": "application/octet-stream",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const publicFiles = new Set(["/index.html", "/targets.mind"]);

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/api/chat" && req.method === "POST") {
    const request = new Request(url, {
      method: "POST",
      headers: { "content-type": req.headers["content-type"] || "application/json" },
      body: await readBody(req),
    });
    const response = await chatPost(request);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
    return;
  }

  const pathname = url.pathname === "/" ? "/index.html" : normalize(url.pathname);
  if (req.method !== "GET" || !publicFiles.has(pathname)) {
    res.writeHead(404).end("Not found");
    return;
  }

  try {
    const file = await readFile(join(root, pathname));
    res.writeHead(200, { "Content-Type": mimeTypes[extname(pathname)] || "application/octet-stream" });
    res.end(file);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(port, () => console.log(`Dev server running on http://localhost:${port}`));
