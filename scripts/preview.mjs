// Serves the built site from out/ the way a static host does: npm run preview
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".txt": "text/plain; charset=utf-8", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".svg": "image/svg+xml"
};
const port = Number(process.env.PORT ?? 3101);
const read = path => readFile(join("out", path)).then(body => ({ path, body }), () => undefined);

createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, "http://localhost").pathname));
  const file = (extname(path) && (await read(path))) || (await read(`${path}.html`)) || (await read(join(path, "index.html")));
  const { path: found, body } = file ?? (await read("404.html"));
  response.writeHead(file ? 200 : 404, { "content-type": types[extname(found)] ?? "application/octet-stream" }).end(body);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
