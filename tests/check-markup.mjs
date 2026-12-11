import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const cssTokens = fs.readFileSync(path.join(root, "css/tokens.css"), "utf8");
const errors = [];

const required = [
  ["#211B1E", cssTokens.toUpperCase().includes("#211B1E")],
  ["#392D2D", cssTokens.toUpperCase().includes("#392D2D")],
  ["#80647D", cssTokens.toUpperCase().includes("#80647D")],
  ["#C9A17E", cssTokens.toUpperCase().includes("#C9A17E")],
  ["#F4E8DD", cssTokens.toUpperCase().includes("#F4E8DD")],
  ["un h1", (html.match(/<h1\b/g) || []).length === 1],
  ["header", html.includes("<header")],
  ["nav", html.includes("<nav")],
  ["main", html.includes("<main")],
  ["footer", html.includes("<footer")],
  ["type=module", html.includes('type="module"')],
  ["placeholder", html.includes('data-placeholder="true"') && html.includes("NO PUBLICABLE")],
  ["sin Google Fonts", !/fonts\.googleapis|fonts\.gstatic/i.test(html)],
];

for (const [label, ok] of required) {
  if (!ok) errors.push(label);
}

if (errors.length) {
  console.error("Fallos de marcado: " + errors.join(", "));
  process.exit(1);
}

console.log("OK. Marcado y tokens de CHZ-01 verificados en archivos.");
