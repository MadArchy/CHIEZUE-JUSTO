import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const forbidden = [
  "react",
  "next",
  "vue",
  "angular",
  "jquery",
  "gsap",
  "scrolltrigger",
  "tailwindcss",
  "bootstrap",
  "from \"react\"",
  "from 'react'",
];
const scanDirs = ["css", "js", "index.html", "404.html"];
const allowedExt = new Set([".html", ".css", ".js", ".mjs", ".svg", ".md"]);

function walk(entry, files = []) {
  const full = path.join(root, entry);
  const stats = fs.statSync(full);
  if (stats.isDirectory()) {
    for (const child of fs.readdirSync(full)) {
      walk(path.join(entry, child), files);
    }
  } else if (allowedExt.has(path.extname(full))) {
    files.push(entry);
  }
  return files;
}

const files = scanDirs.flatMap((entry) => walk(entry));
const hits = [];

for (const file of files) {
  const text = fs.readFileSync(path.join(root, file), "utf8").toLowerCase();
  for (const token of forbidden) {
    if (text.includes(token)) {
      hits.push(`${file}: ${token}`);
    }
  }
}

if (hits.length) {
  console.error("Tecnología prohibida detectada:\n" + hits.join("\n"));
  process.exit(1);
}

console.log(`OK. ${files.length} archivos sin rastros de frameworks prohibidos.`);
