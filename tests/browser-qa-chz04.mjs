import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = process.env.CHIEZUE_EVIDENCE_DIR
  ? path.resolve(process.env.CHIEZUE_EVIDENCE_DIR)
  : path.join(root, "evidence", "chz-04");
const baseURL = process.env.CHIEZUE_URL || "http://127.0.0.1:4173";
const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = Number(process.env.CHROME_DEBUG_PORT || 9227);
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

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-qa4-"));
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
  if (!fs.existsSync(chromePath)) throw new Error("Chrome missing");
  await waitForDebugger();
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
  const cdp = createCdp((targets.find((t) => t.type === "page") || targets[0]).webSocketDebuggerUrl);
  await cdp.send("Network.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Page.enable");
  await cdp.send("Log.enable");

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send("Page.navigate", { url: `${baseURL}/joyeria.html` });
  await wait(1200);

  const catalog = await evalPage(cdp, `({
    cards: document.querySelectorAll("[data-product-card]").length,
    visible: [...document.querySelectorAll("[data-product-card]")].filter(n=>!n.hidden).length,
    families: document.querySelectorAll(".family-nav a").length,
    count: document.querySelector("[data-catalog-count]")?.textContent.trim()
  })`);
  let shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "catalog-desktop.png"), Buffer.from(shot.data, "base64"));

  const search = await evalPage(cdp, `(async()=>{
    const input=document.querySelector("[data-catalog-search]");
    input.value="frailejon";
    input.dispatchEvent(new Event("input",{bubbles:true}));
    await new Promise(r=>setTimeout(r,50));
    const visible=[...document.querySelectorAll("[data-product-card]")].filter(n=>!n.hidden).map(n=>n.dataset.name);
    return {visible,count:document.querySelector("[data-catalog-count]")?.textContent.trim()};
  })()`);

  await evalPage(cdp, `document.querySelector("[data-catalog-form]").reset(); document.querySelector("[data-catalog-family]").value="flores-del-paramo"; document.querySelector("[data-catalog-family]").dispatchEvent(new Event("change",{bubbles:true}));`);
  await wait(80);
  const filtered = await evalPage(cdp, `[...document.querySelectorAll("[data-product-card]")].filter(n=>!n.hidden).map(n=>n.dataset.name)`);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "catalog-filtered.png"), Buffer.from(shot.data, "base64"));

  await evalPage(cdp, `document.querySelector("[data-catalog-search]").value="zzzz-sin-pieza"; document.querySelector("[data-catalog-search]").dispatchEvent(new Event("input",{bubbles:true}));`);
  await wait(50);
  const empty = await evalPage(cdp, `({emptyHidden:document.querySelector("[data-catalog-empty]")?.hidden,visible:[...document.querySelectorAll("[data-product-card]")].filter(n=>!n.hidden).length})`);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "catalog-empty-results.png"), Buffer.from(shot.data, "base64"));

  await evalPage(cdp, `document.querySelector("[data-catalog-empty] [data-catalog-reset]").click()`);
  await wait(50);
  const reset = await evalPage(cdp, `[...document.querySelectorAll("[data-product-card]")].filter(n=>!n.hidden).length`);

  await evalPage(cdp, `document.querySelector("[data-catalog-sort]").value="price-asc"; document.querySelector("[data-catalog-sort]").dispatchEvent(new Event("change",{bubbles:true}));`);
  const sorted = await evalPage(cdp, `[...document.querySelectorAll("[data-product-card]")].filter(n=>!n.hidden).slice(0,3).map(n=>Number(n.dataset.launch))`);

  await evalPage(cdp, `document.querySelector("[data-catalog-sort]").value="price-desc"; document.querySelector("[data-catalog-sort]").dispatchEvent(new Event("change",{bubbles:true}));`);
  const sortedDesc = await evalPage(cdp, `[...document.querySelectorAll("[data-product-card]")].filter(n=>!n.hidden).slice(0,3).map(n=>Number(n.dataset.launch))`);
  await evalPage(cdp, `document.querySelector("[data-catalog-sort]").value="name"; document.querySelector("[data-catalog-sort]").dispatchEvent(new Event("change",{bubbles:true}));`);
  const sortedName = await evalPage(cdp, `[...document.querySelectorAll("[data-product-card]")].filter(n=>!n.hidden).slice(0,3).map(n=>n.dataset.name)`);
  await evalPage(cdp, `document.querySelector("[data-catalog-min]").value="400000"; document.querySelector("[data-catalog-max]").value="500000"; document.querySelector("[data-catalog-min]").dispatchEvent(new Event("input",{bubbles:true}));`);
  const range = await evalPage(cdp, `[...document.querySelectorAll("[data-product-card]")].filter(n=>!n.hidden).map(n=>({name:n.dataset.name,launch:Number(n.dataset.launch)}))`);
  await evalPage(cdp, `document.querySelector("[data-catalog-search]").value="<img src=x onerror=alert(1)>"; document.querySelector("[data-catalog-search]").dispatchEvent(new Event("input",{bubbles:true}));`);
  const xss = await evalPage(cdp, `({visible:[...document.querySelectorAll("[data-product-card]")].filter(n=>!n.hidden).length, injected:Boolean(document.querySelector("img[src='x']"))})`);
  await evalPage(cdp, `history.replaceState({}, "", "?family=flores-del-paramo&utm_source=audit"); document.querySelector("[data-catalog-reset]").click();`);
  await wait(80);
  const resetUrl = await evalPage(cdp, `({href:location.href, family:new URL(location.href).searchParams.get("family"), utm:new URL(location.href).searchParams.get("utm_source")})`);

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await wait(200);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "catalog-mobile.png"), Buffer.from(shot.data, "base64"));

  const menu = await evalPage(cdp, `(()=>{const t=document.querySelector("[data-nav-toggle]");const nav=document.querySelector("[data-nav]");if(getComputedStyle(t).display==="none") return {skipped:true};t.click();const opened=nav.classList.contains("is-open");document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));const closed=!nav.classList.contains("is-open");const focus=document.activeElement===t;if(!closed) t.click();return {opened,closed,focus};})()`);

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send("Page.navigate", { url: `${baseURL}/productos/anillo-flor-de-frailejon.html` });
  await wait(800);
  const product = await evalPage(cdp, `({h1:document.querySelector("h1")?.textContent.trim(),launch:document.querySelector("[data-price-cop='417568']")?true:false,regular:document.querySelector("[data-price-cop='469177']")?true:false,galleryDisabled:document.querySelector("[data-gallery-next]")?.disabled,related:document.querySelectorAll(".related [data-product-card]").length,viewport:innerWidth})`);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "product-desktop.png"), Buffer.from(shot.data, "base64"));
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await wait(200);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "product-mobile.png"), Buffer.from(shot.data, "base64"));

  const pages = [
    "anillo-flor-de-niebla","anillo-petalo-de-alba","aretes-topitos-flor-de-alba","aretes-espiral-de-agua","candongas-espiral-de-agua-grande","peces-corriente-de-montana","peces-corriente-de-montana-dorados","dije-brisa-del-bosque","hojas-monstera-dorada","brazalete-jardin-de-plata","dije-sol-de-paramo","dije-sol-de-sabana","dije-agata-de-niebla","anillo-luna-llena","anillo-espejo-de-laguna","argolla-corteza-serena","argolla-horizonte","anillo-corteza-y-brillo","argolla-sendero-de-piedra","argolla-surco-de-agua","argolla-sendero-dorada"
  ];
  const missingPages = [];
  for (const slug of pages) {
    await cdp.send("Page.navigate", { url: `${baseURL}/productos/${slug}.html` });
    await wait(250);
    const ok = await evalPage(cdp, `Boolean(document.querySelector("h1"))`);
    if (!ok) missingPages.push(slug);
  }

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(1600);
  const hero = await evalPage(cdp, `({href:document.querySelector("[data-scene-product-link]")?.getAttribute("href"),name:document.querySelector("[data-scene-name]")?.textContent.trim(),status:document.documentElement.dataset.motionStatus,jsMotion:document.documentElement.classList.contains("js-motion")})`);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "hero-product-link.png"), Buffer.from(shot.data, "base64"));

  const familiesPage = await (async () => {
    await cdp.send("Page.navigate", { url: `${baseURL}/colecciones.html` });
    await wait(700);
    return evalPage(cdp, `document.querySelectorAll(".family-block").length`);
  })();

  const overflow = [];
  await cdp.send("Page.navigate", { url: `${baseURL}/joyeria.html` });
  await wait(700);
  for (const [w, h] of [[360, 800], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await wait(150);
    overflow.push(await evalPage(cdp, `({w:innerWidth,overflowX:document.documentElement.scrollWidth>document.documentElement.clientWidth+1})`));
  }

  const failed = cdp.events.filter((e) => e.method === "Network.loadingFailed" && !e.params?.canceled);
  const consoleErrors = cdp.events
    .filter((e) => e.method === "Runtime.exceptionThrown" || (e.method === "Log.entryAdded" && e.params?.entry?.level === "error"))
    .map((e) => e.params?.exceptionDetails?.text || e.params?.entry?.text);

  const searchOk = search.visible.length === 1 && search.visible[0].includes("frailejón");
  const filterOk = filtered.length === 3;
  const emptyOk = empty.visible === 0 && empty.emptyHidden === false;
  const resetOk = reset === 22;
  const sortOk = sorted[0] <= sorted[1] && sorted[1] <= sorted[2];
  const sortDescOk = sortedDesc[0] >= sortedDesc[1] && sortedDesc[1] >= sortedDesc[2];
  const sortNameOk = sortedName.length === 3 && sortedName.slice().sort((a, b) => a.localeCompare(b, "es")).join("|") === sortedName.join("|");
  const rangeOk = range.length > 0 && range.every((item) => item.launch >= 400000 && item.launch <= 500000);
  const xssOk = xss.visible === 0 && xss.injected === false;
  const resetUrlOk = resetUrl.family == null && resetUrl.utm === "audit";
  const overflowFail = overflow.filter((item) => item.overflowX);
  const status = catalog.cards === 22 && catalog.families === 8 && searchOk && filterOk && emptyOk && resetOk && sortOk && sortDescOk && sortNameOk && rangeOk && xssOk && resetUrlOk && product.launch && product.viewport >= 1280 && missingPages.length === 0 && familiesPage === 8 && hero.href?.includes("anillo-flor-de-frailejon") && overflowFail.length === 0 && consoleErrors.length === 0 && failed.length === 0 ? "PASS" : "FAIL";

  const browser = { catalog, search, filtered, empty, reset, sorted, sortedDesc, sortedName, range, xss, resetUrl, product, missingPages, familiesPage, hero, overflow, menu, consoleErrors, failed: failed.length, status };
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify(browser, null, 2));
  cdp.close();
  console.log(`BROWSER_QA_CHZ04 ${status}`);
  if (status !== "PASS") {
    console.log(JSON.stringify(browser, null, 2));
    exitCode = 1;
  }
} catch (error) {
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify({ status: "FAIL", error: String(error) }, null, 2));
  console.error(error);
  exitCode = 1;
} finally {
  chrome.kill();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* ignore */ }
}
process.exit(exitCode);
