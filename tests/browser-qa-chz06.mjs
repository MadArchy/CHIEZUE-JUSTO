import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = process.env.CHIEZUE_EVIDENCE_DIR
  ? path.resolve(process.env.CHIEZUE_EVIDENCE_DIR)
  : path.join(root, "evidence", "chz-06");
const baseURL = process.env.CHIEZUE_URL || "http://127.0.0.1:4173";
const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = Number(process.env.CHROME_DEBUG_PORT || 9250);
fs.mkdirSync(outDir, { recursive: true });

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForDebugger() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return res.json();
    } catch { /* retry */ }
    await wait(250);
  }
  throw new Error("Chrome debugger did not start");
}

function createCdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let nextId = 1;
  const pending = new Map();
  const events = [];
  const ready = new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve);
    ws.addEventListener("error", reject);
  });
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    } else if (message.method) events.push(message);
  });
  return {
    events,
    async send(method, params = {}) {
      await ready;
      const id = nextId;
      nextId += 1;
      const result = new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
      ws.send(JSON.stringify({ id, method, params }));
      return result;
    },
    close() { ws.close(); },
  };
}

async function evalPage(cdp, expression) {
  const result = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "eval error");
  return result.result.value;
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-qa6-"));
const chrome = spawn(chromePath, [
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  "--no-first-run",
  "--disable-extensions",
  "--headless=new",
  "--disable-gpu",
  "about:blank",
], { stdio: "ignore" });

let exitCode = 0;
try {
  await waitForDebugger();
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
  const cdp = createCdp((targets.find((t) => t.type === "page") || targets[0]).webSocketDebuggerUrl);
  await cdp.send("Network.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Page.enable");
  await cdp.send("Log.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  async function pageMeta(url) {
    await cdp.send("Page.navigate", { url });
    await wait(700);
    return evalPage(cdp, `({
      title: document.title,
      robots: document.querySelector('meta[name="robots"]')?.content,
      description: document.querySelector('meta[name="description"]')?.content || null,
      h1: document.querySelector("h1")?.textContent.trim(),
      crumbs: Boolean(document.querySelector(".crumbs, [aria-label='Migas de pan']")),
      og: document.querySelector('meta[property="og:site_name"]')?.content,
      jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].length,
      canonical: document.querySelector('link[rel="canonical"]')?.href || null
    })`);
  }

  const home = await pageMeta(`${baseURL}/index.html`);
  const catalog = await pageMeta(`${baseURL}/joyeria.html`);
  const collections = await pageMeta(`${baseURL}/colecciones.html`);
  const product = await pageMeta(`${baseURL}/productos/anillo-flor-de-frailejon.html`);
  const bag = await pageMeta(`${baseURL}/bolsa.html`);

  const missing = await fetch(`${baseURL}/ruta-inexistente-chz06`);
  const notFound = { status: missing.status, title: null };
  await cdp.send("Page.navigate", { url: `${baseURL}/ruta-inexistente-chz06` });
  await wait(500);
  notFound.title = await evalPage(cdp, `document.title`);

  const noscriptHome = await fetch(`${baseURL}/index.html`).then((r) => r.text());
  const withoutJs = noscriptHome.includes("<h1") && noscriptHome.includes("Amanecer") && noscriptHome.includes("joyeria.html");

  const overflow = [];
  await cdp.send("Page.navigate", { url: `${baseURL}/joyeria.html` });
  await wait(600);
  for (const [w, h] of [[360, 800], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await wait(120);
    overflow.push(await evalPage(cdp, `({w:innerWidth,overflowX:document.documentElement.scrollWidth>document.documentElement.clientWidth+1})`));
  }

  const consoleErrors = cdp.events
    .filter((e) => e.method === "Runtime.exceptionThrown" || (e.method === "Log.entryAdded" && e.params?.entry?.level === "error"))
    .map((e) => e.params?.exceptionDetails?.text || e.params?.entry?.text)
    .filter((text) => !String(text).includes("404"));
  const failed = cdp.events.filter((e) => e.method === "Network.loadingFailed" && !e.params?.canceled);

  const ok = home.robots?.includes("noindex")
    && catalog.h1 === "Joyería"
    && collections.crumbs
    && product.crumbs
    && product.jsonld === 0
    && product.canonical == null
    && bag.robots?.includes("noindex")
    && notFound.status === 404
    && withoutJs
    && overflow.every((item) => !item.overflowX)
    && consoleErrors.length === 0
    && failed.length === 0;
  const status = ok ? "PASS" : "FAIL";
  const browser = { home, catalog, collections, product, bag, notFound, withoutJs, overflow, consoleErrors, failed: failed.length, status };
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify(browser, null, 2));
  console.log(`BROWSER_QA_CHZ06 ${status}`);
  if (status !== "PASS") {
    console.log(JSON.stringify(browser, null, 2));
    exitCode = 1;
  }
  cdp.close();
} catch (error) {
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify({ status: "FAIL", error: String(error) }, null, 2));
  console.error(error);
  exitCode = 1;
} finally {
  chrome.kill();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* ignore */ }
}
process.exit(exitCode);
