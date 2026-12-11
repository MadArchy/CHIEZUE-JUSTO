import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cssTokens = fs.readFileSync(path.join(root, "css/tokens.css"), "utf8");
const layout = fs.readFileSync(path.join(root, "css/layout.css"), "utf8");
const home = fs.readFileSync(path.join(root, "css/pages/home.css"), "utf8");
const errors = [];

function checkPage(file) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const checks = [
    ["un h1", (html.match(/<h1\b/g) || []).length === 1],
    ["header", html.includes("<header")],
    ["nav", html.includes("<nav")],
    ["main", html.includes("<main")],
    ["footer", html.includes("<footer")],
    ["type=module", html.includes('type="module"')],
    ["placeholder", html.includes('data-placeholder="true"') && html.includes("NO PUBLICABLE")],
    ["sin Google Fonts", !/fonts\.googleapis|fonts\.gstatic/i.test(html)],
    ["logo placeholder", html.includes("logo-chiezue.placeholder.svg")],
    ["footer placeholder", html.includes('footer-brand') && html.includes("data-placeholder=\"true\"")],
    ["sin Bogotá", !/bogotá|bogota/i.test(html)],
  ];
  for (const [label, ok] of checks) {
    if (!ok) errors.push(`${file}: ${label}`);
  }
}

checkPage("index.html");
checkPage("404.html");

const tokenChecks = [
  ["#211B1E", cssTokens.toUpperCase().includes("#211B1E")],
  ["#392D2D", cssTokens.toUpperCase().includes("#392D2D")],
  ["#80647D", cssTokens.toUpperCase().includes("#80647D")],
  ["#C9A17E", cssTokens.toUpperCase().includes("#C9A17E")],
  ["#F4E8DD", cssTokens.toUpperCase().includes("#F4E8DD")],
  ["scene-glow", cssTokens.includes("--scene-glow")],
  ["brand-note accent", /brand-note[\s\S]*color:\s*var\(--color-accent\)/.test(layout)],
  ["gallery img", home.includes(".gallery-media img")],
  ["scene-glow usage", home.includes("var(--scene-glow)")],
  ["sin grid-column huérfano", !/nav-toggle[\s\S]{0,80}grid-column:\s*3/.test(layout)],
];

for (const [label, ok] of tokenChecks) {
  if (!ok) errors.push(`css: ${label}`);
}

const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
if (!index.includes('data-price-cop="417568"') || !index.includes('data-price-cop="469177"')) {
  errors.push("index.html: precios de flor de frailejón");
}
if (!index.includes('data-layer="background"') || !index.includes('data-scene-index="0"')) {
  errors.push("index.html: contratos de capas/escena");
}
if (!index.includes('data-layer="depth"') || !index.includes('data-layer="texture"')) {
  errors.push("index.html: capas cinematográficas");
}
if (!fs.existsSync(path.join(root, "data/scenes.json"))) {
  errors.push("data/scenes.json ausente");
} else {
  const scenes = JSON.parse(fs.readFileSync(path.join(root, "data/scenes.json"), "utf8"));
  if (!Array.isArray(scenes.scenes) || scenes.scenes.length !== 4) {
    errors.push("data/scenes.json: se esperan 4 escenas");
  }
  const prices = scenes.scenes.map((item) => item.launchPriceCOP);
  if (!prices.includes(417568) || !prices.includes(406219) || !prices.includes(389642) || !prices.includes(421132)) {
    errors.push("data/scenes.json: precios documentales");
  }
}

if (errors.length) {
  console.error("Fallos de marcado:\n" + errors.join("\n"));
  process.exit(1);
}

console.log("OK. Marcado, tokens y contratos de CHZ-01 verificados.");
