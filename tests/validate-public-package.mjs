import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { buildPublicPackage, resolveSafe, collectRuntimeFiles, sha256 } from "../js/packaging/public-package.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
function check(label, cond) {
  if (!cond) errors.push(label);
}

const dest = path.join(root, "evidence", "chz-07", "public-qa");
fs.rmSync(dest, { recursive: true, force: true });
const qa = buildPublicPackage({ root, dest, mode: "qa", readiness: { PUBLICATION_READINESS_STATUS: "BLOCKED" } });
check("qa ok blocked", qa.ok === true);
check("manifest", fs.existsSync(path.join(dest, "package-manifest.json")));
check("index included", fs.existsSync(path.join(dest, "index.html")));
check("css included", fs.existsSync(path.join(dest, "css/tokens.css")));
check("js runtime included", fs.existsSync(path.join(dest, "js/main.js")));
check("products json", fs.existsSync(path.join(dest, "data/products.json")));
check("docs excluded", !fs.existsSync(path.join(dest, "docs")));
check("tests excluded", !fs.existsSync(path.join(dest, "tests")));
check("evidence excluded", !fs.existsSync(path.join(dest, "evidence")));
check("referencias excluded", !fs.existsSync(path.join(dest, "referencias")));
check("scripts excluded", !fs.existsSync(path.join(dest, "scripts")));
check("seo tooling excluded", !fs.existsSync(path.join(dest, "js/seo")));
check("packaging excluded", !fs.existsSync(path.join(dest, "js/packaging")));

const listed = qa.files.map((f) => f.file);
check("no md", listed.every((f) => !f.endsWith(".md")));
check("fingerprint", typeof qa.fingerprint === "string" && qa.fingerprint.length === 64);

for (const entry of qa.files) {
  const buf = fs.readFileSync(path.join(dest, entry.file));
  check(`hash ${entry.file}`, sha256(buf) === entry.sha256);
}

let traversal = false;
try {
  resolveSafe(root, dest, "../secret.txt");
} catch {
  traversal = true;
}
check("reject traversal", traversal);

let outside = false;
try {
  resolveSafe(root, dest, path.join("..", "Windows", "win.ini"));
} catch {
  outside = true;
}
check("reject outside", outside);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-pkg-"));
fs.writeFileSync(path.join(root, ".env.synthetic-chz07"), "SECRET=not-for-reports");
fs.writeFileSync(path.join(root, "assets", "unexpected.bak"), "backup-not-for-package");
try {
  const withSecret = buildPublicPackage({ root, dest: path.join(tmp, "pkg"), mode: "qa" });
  check("secret env excluded", !withSecret.files.some((f) => f.file.includes(".env")));
  check("unexpected bak excluded by allowlist", !withSecret.files.some((f) => f.file.endsWith(".bak")));
} finally {
  fs.unlinkSync(path.join(root, ".env.synthetic-chz07"));
  fs.unlinkSync(path.join(root, "assets", "unexpected.bak"));
}

let symlinkRejected = "NOT RUN";
const link = path.join(tmp, "outside-link");
const outsideFile = path.join(tmp, "outside.txt");
fs.writeFileSync(outsideFile, "external");
try {
  fs.symlinkSync(outsideFile, path.join(root, "assets", "symlink-chz07.dat"));
  try {
    resolveSafe(root, dest, "assets/symlink-chz07.dat");
    symlinkRejected = "FAIL";
  } catch (err) {
    symlinkRejected = String(err.message).includes("symlink") ? "PASS" : "FAIL";
  }
  fs.lstatSync(path.join(root, "assets", "symlink-chz07.dat"));
  fs.unlinkSync(path.join(root, "assets", "symlink-chz07.dat"));
} catch {
  symlinkRejected = "NOT RUN";
}
check("symlink handled", symlinkRejected !== "FAIL");

const publish = buildPublicPackage({
  root,
  dest: path.join(tmp, "publish"),
  mode: "publish",
  readiness: { PUBLICATION_READINESS_STATUS: "BLOCKED" },
});
check("publish blocked", publish.ok === false);

const runtime = collectRuntimeFiles(root);
check("robots included", runtime.includes("robots.txt"));
check("22 products", runtime.filter((f) => f.startsWith("productos/") && f.endsWith(".html")).length === 22);

const serverPort = 4188;
const server = spawn(process.execPath, [path.join(root, "tests/dev-server.mjs")], {
  env: { ...process.env, PORT: String(serverPort), CHIEZUE_ROOT: dest, CHIEZUE_SECURITY_HEADERS: "1" },
  stdio: "ignore",
});
await new Promise((r) => setTimeout(r, 600));
try {
  const home = await fetch(`http://127.0.0.1:${serverPort}/index.html`);
  const css = await fetch(`http://127.0.0.1:${serverPort}/css/tokens.css`);
  const js = await fetch(`http://127.0.0.1:${serverPort}/js/main.js`);
  const json = await fetch(`http://127.0.0.1:${serverPort}/data/products.json`);
  const missing = await fetch(`http://127.0.0.1:${serverPort}/docs/status.md`);
  check("package http index", home.status === 200);
  check("package css", css.status === 200);
  check("package js", js.status === 200);
  check("package catalog json", json.status === 200 && (await json.json()).products.length === 22);
  check("docs not served from package", missing.status === 404);
  check("csp header", (home.headers.get("content-security-policy") || "").includes("default-src"));
  check("nosniff", home.headers.get("x-content-type-options") === "nosniff");
  const html = await home.text();
  check("package noindex", html.includes("noindex"));
} finally {
  server.kill();
}

const cli = spawnSync(process.execPath, [path.join(root, "scripts/build-public-package.mjs"), `--dest=${path.join(tmp, "cli")}`], {
  encoding: "utf8",
});
check("cli qa exit 0", cli.status === 0);

const out = path.join(root, "evidence", "chz-07");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "public-package-results.json"), JSON.stringify({
  status: errors.length ? "FAIL" : "PASS",
  errors,
  fileCount: qa.fileCount,
  fingerprint: qa.fingerprint,
  symlinkRejected,
}, null, 2));
fs.copyFileSync(path.join(dest, "package-manifest.json"), path.join(out, "public-package-manifest.json"));
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* ignore */ }
if (errors.length) {
  console.error("PUBLIC_PACKAGE FAIL\n" + errors.join("\n"));
  process.exit(1);
}
console.log(`PUBLIC_PACKAGE PASS files=${qa.fileCount} fingerprint=${qa.fingerprint}`);
