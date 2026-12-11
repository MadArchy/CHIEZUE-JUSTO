import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.CHIEZUE_ROOT
  ? path.resolve(process.env.CHIEZUE_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootPrefix = root.endsWith(path.sep) ? root : `${root}${path.sep}`;
const port = Number(process.env.PORT || 4173);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);
  let relative = decodeURIComponent(url.pathname);
  if (relative === "/") relative = "/index.html";

  const filePath = path.normalize(path.join(root, relative));
  if (filePath !== root && !filePath.startsWith(rootPrefix)) {
    send(res, 403, "Forbidden");
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      const notFound = path.join(root, "404.html");
      fs.readFile(notFound, (readErr, data) => {
        if (readErr) {
          send(res, 404, "Not found");
          return;
        }
        send(res, 404, data, { "Content-Type": "text/html; charset=utf-8" });
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        send(res, 500, "Error");
        return;
      }
      const headers = { "Content-Type": types[ext] || "application/octet-stream" };
      if (process.env.CHIEZUE_SECURITY_HEADERS === "1") {
        headers["X-Content-Type-Options"] = "nosniff";
        headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
        headers["X-Frame-Options"] = "DENY";
        headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
        headers["Content-Security-Policy"] = "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
      }
      send(res, 200, data, headers);
    });
  });
});

server.listen(port, "127.0.0.1", () => {
  process.stdout.write(`CHIEZUE static server http://127.0.0.1:${port}/\n`);
});
