import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const DENY_PREFIXES = [
  ".git",
  "docs",
  "tests",
  "evidence",
  "referencias",
  "scripts",
  "node_modules",
  "CHIEZUE_PLAN",
  "assets/visual/generated",
];

export const DENY_FILES = [".env", ".env.local", ".env.production"];
export const DENY_EXT = new Set([".md", ".pdf", ".mp4", ".log", ".map", ".bak", ".tmp", ".dat"]);
export const ALLOW_EXT = new Set([
  ".html",
  ".css",
  ".js",
  ".json",
  ".txt",
  ".xml",
  ".svg",
  ".webp",
  ".avif",
  ".png",
  ".jpg",
  ".jpeg",
  ".ico",
  ".woff2",
  ".woff",
]);

export function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

export function isDeniedRel(rel) {
  const norm = rel.replaceAll("\\", "/");
  if (norm.split("/").some((part) => part === ".." || part === ".")) return true;
  if (DENY_FILES.includes(path.posix.basename(norm))) return true;
  if (DENY_PREFIXES.some((prefix) => norm === prefix || norm.startsWith(`${prefix}/`))) return true;
  const ext = path.posix.extname(norm).toLowerCase();
  if (!ext || DENY_EXT.has(ext) || !ALLOW_EXT.has(ext)) return true;
  return false;
}

export function resolveSafe(root, dest, rel) {
  const rootAbs = path.resolve(root);
  const destAbs = path.resolve(dest);
  if (rel.includes("\0") || rel.includes("..")) {
    throw new Error(`unsafe relative path: ${rel}`);
  }
  const from = path.resolve(rootAbs, rel);
  const to = path.resolve(destAbs, rel);
  const rootPrefix = rootAbs.endsWith(path.sep) ? rootAbs : `${rootAbs}${path.sep}`;
  const destPrefix = destAbs.endsWith(path.sep) ? destAbs : `${destAbs}${path.sep}`;
  if (from !== rootAbs && !from.startsWith(rootPrefix)) throw new Error("source outside workspace");
  if (to !== destAbs && !to.startsWith(destPrefix)) throw new Error("destination outside package");
  let st;
  try {
    st = fs.lstatSync(from);
  } catch {
    throw new Error(`missing: ${rel}`);
  }
  if (st.isSymbolicLink()) throw new Error(`symlink rejected: ${rel}`);
  return { from, to, st };
}

export function collectRuntimeFiles(root, { mode = "qa" } = {}) {
  const files = [];
  const add = (rel) => {
    const norm = rel.replaceAll("\\", "/");
    if (isDeniedRel(norm)) return;
    const full = path.join(root, rel);
    if (!fs.existsSync(full)) return;
    files.push(norm);
  };
  const baseFiles = ["index.html", "joyeria.html", "colecciones.html", "bolsa.html", "404.html", "robots.txt"];
  if (mode === "publish") baseFiles.push("sitemap.xml");
  baseFiles.forEach(add);
  walk(path.join(root, "productos"), "productos", add);
  walk(path.join(root, "css"), "css", add);
  walk(path.join(root, "js"), "js", (rel) => {
    const norm = rel.replaceAll("\\", "/");
    if (norm.startsWith("js/seo/") || norm.startsWith("js/packaging/")) return;
    add(rel);
  });
  walk(path.join(root, "assets"), "assets", add);
  ["data/products.json", "data/collections.json", "data/scenes.json", "data/commerce-config.json", "data/site-config.json"].forEach(add);
  return [...new Set(files)].sort();
}

function walk(abs, rel, add) {
  if (!fs.existsSync(abs)) return;
  const st = fs.lstatSync(abs);
  if (st.isSymbolicLink()) return;
  if (st.isDirectory()) {
    for (const child of fs.readdirSync(abs)) {
      walk(path.join(abs, child), path.posix.join(rel.replaceAll("\\", "/"), child), add);
    }
    return;
  }
  add(rel);
}

export function buildPublicPackage({ root, dest, mode = "qa", readiness }) {
  if (mode === "publish") {
    if (!readiness || readiness.PUBLICATION_READINESS_STATUS !== "READY") {
      return { ok: false, reason: "PUBLICATION_READINESS_BLOCKED", files: [] };
    }
  }
  fs.mkdirSync(dest, { recursive: true });
  const files = collectRuntimeFiles(root, { mode });
  const manifest = [];
  for (const rel of files) {
    const { from, to, st } = resolveSafe(root, dest, rel);
    if (!st.isFile()) continue;
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
    const buf = fs.readFileSync(to);
    manifest.push({ file: rel.replaceAll("\\", "/"), bytes: buf.length, sha256: sha256(buf) });
  }
  const payload = {
    mode,
    generated: "local-only",
    fileCount: manifest.length,
    files: manifest,
    fingerprint: sha256(Buffer.from(manifest.map((f) => `${f.file}:${f.sha256}`).join("\n"))),
  };
  fs.writeFileSync(path.join(dest, "package-manifest.json"), JSON.stringify(payload, null, 2));
  return { ok: true, dest, ...payload };
}
