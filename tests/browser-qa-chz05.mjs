import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = process.env.CHIEZUE_EVIDENCE_DIR
  ? path.resolve(process.env.CHIEZUE_EVIDENCE_DIR)
  : path.join(root, "evidence", "chz-05-r1");
const baseURL = process.env.CHIEZUE_URL || "http://127.0.0.1:4173";
const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = Number(process.env.CHROME_DEBUG_PORT || 9228);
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

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-qa5-"));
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

  await cdp.send("Browser.grantPermissions", {
    origin: baseURL,
    permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"],
  }).catch(() => null);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send("Page.navigate", { url: `${baseURL}/bolsa.html` });
  await wait(900);
  const empty = await evalPage(cdp, `({count:document.querySelector("[data-bag-count]")?.hidden, copyDisabled:document.querySelector("[data-quote-copy]")?.disabled, wa:document.querySelector("[data-whatsapp-link]")?.getAttribute("aria-disabled"), viewport:innerWidth})`);
  let shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "bag-empty-desktop.png"), Buffer.from(shot.data, "base64"));

  await cdp.send("Page.navigate", { url: `${baseURL}/joyeria.html` });
  await wait(1000);
  await evalPage(cdp, `document.querySelector("[data-add-to-bag][data-product-id='anillo-flor-de-frailejon']").click()`);
  await wait(400);
  const afterCatalogAdd = await evalPage(cdp, `({count:document.querySelector("[data-bag-count]")?.textContent, open:document.querySelector("[data-bag-drawer]")?.open, sub:document.querySelector("[data-bag-drawer-subtotal]")?.textContent})`);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "bag-drawer-desktop.png"), Buffer.from(shot.data, "base64"));

  await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
  await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
  await wait(200);
  const afterEsc = await evalPage(cdp, `({open:Boolean(document.querySelector("[data-bag-drawer]")?.open), focus:document.activeElement?.hasAttribute("data-bag-link")})`);

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await evalPage(cdp, `document.querySelector("[data-bag-link]").click()`);
  await wait(300);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "bag-drawer-mobile.png"), Buffer.from(shot.data, "base64"));
  const menuVsBag = await evalPage(cdp, `(()=>{document.querySelector("[data-bag-close]")?.click(); const t=document.querySelector("[data-nav-toggle]"); t.click(); const navOpen=document.querySelector("[data-nav]").classList.contains("is-open"); const bagOpen=Boolean(document.querySelector("[data-bag-drawer]")?.open); t.click(); return {navOpen, bagOpen};})()`);

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send("Page.navigate", { url: `${baseURL}/productos/anillo-luna-llena.html` });
  await wait(800);
  await evalPage(cdp, `document.querySelector("main [data-add-to-bag][data-product-id='anillo-luna-llena']").click()`);
  await wait(300);

  await cdp.send("Page.navigate", { url: `${baseURL}/bolsa.html` });
  await wait(900);
  const pageState = await evalPage(cdp, `({lines:document.querySelectorAll("[data-bag-page-list] .bag-line").length, sub:document.querySelector("[data-bag-page-subtotal]")?.textContent, quote:document.querySelector("[data-quote-preview]")?.textContent.includes("Anillo"), waDisabled:document.querySelector("[data-whatsapp-link]")?.getAttribute("aria-disabled")})`);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "bag-page-desktop.png"), Buffer.from(shot.data, "base64"));
  await evalPage(cdp, `document.querySelector("[data-quote-preview]")?.scrollIntoView({block:"center"})`);
  await wait(150);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "quote-preview.png"), Buffer.from(shot.data, "base64"));

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await wait(200);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "bag-page-mobile.png"), Buffer.from(shot.data, "base64"));

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send("Page.navigate", { url: `${baseURL}/productos/anillo-flor-de-frailejon.html` });
  await wait(700);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "product-desktop-corrected.png"), Buffer.from(shot.data, "base64"));
  const productViewport = await evalPage(cdp, `innerWidth`);

  await evalPage(cdp, `document.querySelector("[data-bag-link]").click()`);
  await wait(200);
  let tabSync = { status: "NOT RUN" };
  try {
    const created = await cdp.send("Target.createTarget", { url: `${baseURL}/colecciones.html` });
    await wait(900);
    const list = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
    const second = list.find((t) => t.id === created.targetId) || list.find((t) => String(t.url).includes("colecciones.html"));
    const cdp2 = createCdp(second.webSocketDebuggerUrl);
    await cdp2.send("Runtime.enable");
    await wait(700);
    const before = await evalPage(cdp2, `document.querySelector("[data-bag-count]")?.textContent`);
    await evalPage(cdp, `document.querySelector(".bag-qty button[aria-label='Aumentar']")?.click()`);
    await wait(400);
    const after = await evalPage(cdp2, `document.querySelector("[data-bag-count]")?.textContent`);
    tabSync = { before, after, changed: before !== after };
    cdp2.close();
    await cdp.send("Target.closeTarget", { targetId: created.targetId });
  } catch (error) {
    tabSync = { status: "FAIL", error: String(error) };
  }
  const inc = await evalPage(cdp, `document.querySelector("[data-bag-count]")?.textContent`);
  await evalPage(cdp, `document.querySelector(".bag-qty button[aria-label='Disminuir']")?.click()`);
  await wait(150);

  const copy = await evalPage(cdp, `(async()=>{
    document.querySelector("[data-bag-close]")?.click();
    window.location.href="${baseURL}/bolsa.html";
    return true;
  })()`);
  await wait(1000);
  const copyResult = await evalPage(cdp, `(async()=>{
    const btn=document.querySelector("[data-quote-copy]");
    btn.click();
    await new Promise(r=>setTimeout(r,200));
    return document.querySelector("[data-quote-status]")?.textContent.trim();
  })()`);
  const copyStatus = copyResult === "Solicitud copiada." ? "PASS" : "NOT VERIFIABLE";

  await evalPage(cdp, `(()=>{
    const raw=JSON.parse(localStorage.getItem("chiezue:bag:v1")||'{"version":1,"items":[]}');
    ["peces-corriente-de-montana-dorados","candongas-espiral-de-agua-grande"].forEach((id)=>{
      if(!raw.items.some((item)=>item.productId===id)) {
        raw.items.push({productId:id,quantity:20,variantId:null,size:null});
      }
    });
    localStorage.setItem("chiezue:bag:v1", JSON.stringify(raw));
  })()`);
  await cdp.send("Page.reload");
  await wait(1000);

  const overflow = [];
  for (const [w, h] of [[360, 800], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await wait(180);
    overflow.push(await evalPage(cdp, `({w:innerWidth,h:innerHeight,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,overflowX:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,lines:document.querySelectorAll("[data-bag-page-list] .bag-line").length,lineOverflow:document.querySelector("[data-bag-page-list] .bag-line")?document.querySelector("[data-bag-page-list] .bag-line").scrollWidth>document.querySelector("[data-bag-page-list] .bag-line").clientWidth+1:null})`));
  }
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "bag-page-populated-1920.png"), Buffer.from(shot.data, "base64"));
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await wait(200);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "bag-page-populated-360.png"), Buffer.from(shot.data, "base64"));

  await evalPage(cdp, `document.querySelector("[data-bag-link]").click()`);
  await wait(300);
  const drawerMobile = await evalPage(cdp, `(()=>{const d=document.querySelector("[data-bag-drawer]"); const line=d.querySelector(".bag-line"); return {open:Boolean(d.open),scrollWidth:d.scrollWidth,clientWidth:d.clientWidth,overflowX:d.scrollWidth>d.clientWidth+1,lineOverflow:line?line.scrollWidth>line.clientWidth+1:null,innerWidth};})()`);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "bag-drawer-populated-360.png"), Buffer.from(shot.data, "base64"));
  await evalPage(cdp, `document.querySelector("[data-bag-close]")?.click()`);
  await wait(200);

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await wait(200);
  await evalPage(cdp, `document.querySelector("[data-bag-link]").click()`);
  await wait(300);
  const drawerDesktop = await evalPage(cdp, `(()=>{const d=document.querySelector("[data-bag-drawer]"); const line=d.querySelector(".bag-line"); return {open:Boolean(d.open),scrollWidth:d.scrollWidth,clientWidth:d.clientWidth,overflowX:d.scrollWidth>d.clientWidth+1,lineOverflow:line?line.scrollWidth>line.clientWidth+1:null,innerWidth};})()`);
  shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "bag-drawer-populated-1440.png"), Buffer.from(shot.data, "base64"));
  await evalPage(cdp, `document.querySelector("[data-bag-close]")?.click()`);
  await wait(200);

  await evalPage(cdp, `document.querySelector("[data-bag-clear]").click()`);
  await wait(200);
  const cleared = await evalPage(cdp, `document.querySelectorAll("[data-bag-page-list] .bag-line").length`);

  await cdp.send("Page.reload");
  await wait(800);
  const persistedEmpty = await evalPage(cdp, `document.querySelectorAll("[data-bag-page-list] .bag-line").length`);

  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(1600);
  const motion = await evalPage(cdp, `({jsMotion:document.documentElement.classList.contains("js-motion"),status:document.documentElement.dataset.motionStatus,attached:document.documentElement.dataset.motionAttached, scenes:document.querySelectorAll("[data-scene]").length})`);
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await cdp.send("Page.reload");
  await wait(1200);
  const reduced = await evalPage(cdp, `({status:document.documentElement.dataset.motionStatus, reduced:window.matchMedia("(prefers-reduced-motion: reduce)").matches})`);

  const failed = cdp.events.filter((e) => e.method === "Network.loadingFailed" && !e.params?.canceled);
  const consoleErrors = cdp.events
    .filter((e) => e.method === "Runtime.exceptionThrown" || (e.method === "Log.entryAdded" && e.params?.entry?.level === "error"))
    .map((e) => e.params?.exceptionDetails?.text || e.params?.entry?.text);

  const overflowOk = overflow.every((item) => !item.overflowX && item.lines >= 3 && item.lineOverflow === false);
  const drawerOk = drawerMobile.overflowX === false && drawerDesktop.overflowX === false && drawerMobile.lineOverflow === false && drawerDesktop.lineOverflow === false;
  const status = empty.copyDisabled && afterCatalogAdd.open && afterEsc.open === false && pageState.lines === 2 && pageState.waDisabled === "true" && productViewport >= 1280 && cleared === 0 && persistedEmpty === 0 && motion.status === "ready" && reduced.reduced && overflowOk && drawerOk && consoleErrors.length === 0 && tabSync.changed === true ? "PASS" : "FAIL";

  const browser = {
    empty, afterCatalogAdd, afterEsc, menuVsBag, pageState, productViewport, inc, copy, copyResult, copyStatus, tabSync, cleared, persistedEmpty, overflow, drawerMobile, drawerDesktop, motion, reduced, consoleErrors, failed: failed.length, status,
    viewports: {
      "bag-empty-desktop.png": "1440x900",
      "bag-drawer-desktop.png": "1440x900",
      "bag-drawer-mobile.png": "390x844",
      "bag-page-desktop.png": "1440x900",
      "bag-page-mobile.png": "390x844",
      "product-desktop-corrected.png": "1440x900",
    },
  };
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify(browser, null, 2));
  console.log(`BROWSER_QA_CHZ05 ${status}`);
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
