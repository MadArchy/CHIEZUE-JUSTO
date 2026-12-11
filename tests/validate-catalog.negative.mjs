import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-catalog-neg-"));

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "evidence") continue;
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

copyDir(root, tmp);

function run() {
  return spawnSync(process.execPath, [path.join(tmp, "tests/validate-catalog.mjs")], {
    encoding: "utf8",
    env: { ...process.env, CHIEZUE_ROOT: tmp },
  });
}

const before = run();
const cases = [];

function mutate(label, fn) {
  fn();
  const result = run();
  cases.push({
    label,
    detected: result.status !== 0,
    output: (result.stdout + result.stderr).trim().split("\n").slice(0, 4),
  });
  copyDir(root, tmp);
}

mutate("precio alterado", () => {
  const file = path.join(tmp, "data/products.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  data.products[0].launchPrice = 1;
  fs.writeFileSync(file, JSON.stringify(data));
});

mutate("id duplicado", () => {
  const file = path.join(tmp, "data/products.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  data.products[1].id = data.products[0].id;
  fs.writeFileSync(file, JSON.stringify(data));
});

mutate("producto faltante", () => {
  const file = path.join(tmp, "data/products.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  data.products.pop();
  fs.writeFileSync(file, JSON.stringify(data));
});

mutate("ficha faltante", () => {
  fs.unlinkSync(path.join(tmp, "productos", "anillo-flor-de-niebla.html"));
});

mutate("slug inconsistente", () => {
  const file = path.join(tmp, "data/products.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  data.products[2].slug = "slug-incorrecto";
  fs.writeFileSync(file, JSON.stringify(data));
});

mutate("escena incorrecta", () => {
  const file = path.join(tmp, "data/scenes.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  data.scenes[0].productId = "no-existe";
  fs.writeFileSync(file, JSON.stringify(data));
});

mutate("colecciones incompletas", () => {
  const file = path.join(tmp, "colecciones.html");
  fs.writeFileSync(file, "<html><body>sin familias</body></html>");
});

mutate("ficha sin noindex", () => {
  const file = path.join(tmp, "productos/anillo-flor-de-frailejon.html");
  const html = fs.readFileSync(file, "utf8").replace('name="robots"', 'name="description"');
  fs.writeFileSync(file, html);
});

mutate("joyeria sin data-regular", () => {
  const file = path.join(tmp, "joyeria.html");
  const html = fs.readFileSync(file, "utf8").replaceAll("data-regular=", "data-xregular=");
  fs.writeFileSync(file, html);
});

const after = run();
fs.rmSync(tmp, { recursive: true, force: true });

const allDetected = cases.every((item) => item.detected);
const restored = after.status === 0;
const status = before.status === 0 && allDetected && restored ? "PASS" : "FAIL";
console.log(JSON.stringify({ status, before: before.status, after: after.status, cases }, null, 2));
if (status !== "PASS") process.exit(1);
