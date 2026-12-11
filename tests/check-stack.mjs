import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const forbiddenExt = new Set([".tsx", ".ts", ".jsx"]);
const scanExt = new Set([".html", ".css", ".js", ".mjs", ".svg"]);
const patterns = [
  { id: "react-import", re: /from\s+['"]react(?:-dom)?['"]/i },
  { id: "next.js", re: /next\.js|from\s+['"]next(?:\/|$)/i },
  { id: "vue", re: /from\s+['"]vue['"]|new\s+Vue\(/i },
  { id: "angular", re: /@angular\//i },
  { id: "jquery", re: /jquery(?:\.min)?\.js|\$\(\s*function/i },
  { id: "gsap", re: /\bgsap\b|scrolltrigger/i },
  { id: "tailwind", re: /tailwindcss|cdn\.tailwindcss/i },
  { id: "bootstrap", re: /bootstrap(?:\.min)?\.(?:css|js)/i },
];

const hits = [];

if (fs.existsSync(path.join(root, "package.json"))) {
  const pkg = fs.readFileSync(path.join(root, "package.json"), "utf8").toLowerCase();
  for (const name of ["react", "next", "vue", "angular", "jquery", "gsap", "tailwindcss", "bootstrap", "typescript"]) {
    if (pkg.includes(`"${name}"`)) hits.push(`package.json: ${name}`);
  }
}

function walk(dir) {
  for (const child of fs.readdirSync(dir, { withFileTypes: true })) {
    if (child.name === "node_modules" || child.name === ".git" || child.name === "docs" || child.name === "CHIEZUE_PLAN") {
      continue;
    }
    const full = path.join(dir, child.name);
    if (child.isDirectory()) {
      walk(full);
      continue;
    }
    const ext = path.extname(child.name);
    if (forbiddenExt.has(ext)) {
      hits.push(`${path.relative(root, full)}: extensión ${ext}`);
      continue;
    }
    if (!scanExt.has(ext)) continue;
    const text = fs.readFileSync(full, "utf8");
    for (const pattern of patterns) {
      if (pattern.re.test(text)) {
        hits.push(`${path.relative(root, full)}: ${pattern.id}`);
      }
    }
  }
}

const scanRoots = ["css", "js", "assets", "index.html", "404.html", "joyeria.html", "colecciones.html", "bolsa.html", "productos"];
for (const entry of scanRoots) {
  const full = path.join(root, entry);
  if (!fs.existsSync(full)) continue;
  const stats = fs.statSync(full);
  if (stats.isDirectory()) walk(full);
  else {
    const text = fs.readFileSync(full, "utf8");
    for (const pattern of patterns) {
      if (pattern.re.test(text)) hits.push(`${entry}: ${pattern.id}`);
    }
  }
}

if (hits.length) {
  console.error("Tecnología prohibida detectada:\n" + hits.join("\n"));
  process.exit(1);
}

console.log("OK. Aplicación sin rastros de frameworks prohibidos.");
