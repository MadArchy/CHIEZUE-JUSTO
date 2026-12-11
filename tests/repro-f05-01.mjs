import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "evidence", "chz-05-r1");
const baseURL = process.env.CHIEZUE_URL || "http://127.0.0.1:4173";
const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = Number(process.env.CHROME_DEBUG_PORT || 9240);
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
    }
  });
  return {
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

const seed = `localStorage.setItem("chiezue:bag:v1", JSON.stringify({version:1,items:[
  {productId:"peces-corriente-de-montana-dorados",quantity:20,variantId:null,size:null},
  {productId:"candongas-espiral-de-agua-grande",quantity:12,variantId:null,size:null},
  {productId:"anillo-flor-de-frailejon",quantity:1,variantId:null,size:null}
]}));`;

function metricsExpr(scope) {
  return `(()=>{
    const doc=document.documentElement;
    const drawer=document.querySelector("[data-bag-drawer]");
    const line=document.querySelector("${scope} .bag-line") || document.querySelector(".bag-line");
    const lineSide=line?.querySelector(".bag-line-side");
    return {
      innerWidth,
      docScrollWidth:doc.scrollWidth,
      docClientWidth:doc.clientWidth,
      docOverflowX:doc.scrollWidth>doc.clientWidth+1,
      drawerOpen:Boolean(drawer?.open),
      drawerScrollWidth:drawer?.scrollWidth ?? null,
      drawerClientWidth:drawer?.clientWidth ?? null,
      drawerOverflow:drawer ? drawer.scrollWidth>drawer.clientWidth+1 : null,
      lineScrollWidth:line?.scrollWidth ?? null,
      lineClientWidth:line?.clientWidth ?? null,
      lineOverflow:line ? line.scrollWidth>line.clientWidth+1 : null,
      sideRight:lineSide ? Math.round(lineSide.getBoundingClientRect().right) : null,
      lines:document.querySelectorAll("${scope} .bag-line").length || document.querySelectorAll(".bag-line").length
    };
  })()`;
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-f0501-"));
const chrome = spawn(chromePath, [
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  "--no-first-run",
  "--disable-extensions",
  "--headless=new",
  "--disable-gpu",
  "about:blank",
], { stdio: "ignore" });

try {
  await waitForDebugger();
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
  const cdp = createCdp((targets.find((t) => t.type === "page") || targets[0]).webSocketDebuggerUrl);
  await cdp.send("Runtime.enable");
  await cdp.send("Page.enable");

  await cdp.send("Page.navigate", { url: `${baseURL}/bolsa.html` });
  await wait(900);
  await evalPage(cdp, seed);
  await cdp.send("Page.reload");
  await wait(1000);

  const page = {};
  for (const [w, h] of [[360, 800], [390, 844], [430, 932]]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: true });
    await wait(200);
    page[`${w}x${h}`] = await evalPage(cdp, metricsExpr("[data-bag-page-list]"));
  }

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await evalPage(cdp, `document.querySelector("[data-bag-link]").click()`);
  await wait(300);
  const drawerMobile = await evalPage(cdp, metricsExpr("[data-bag-drawer-list]"));
  await evalPage(cdp, `document.querySelector("[data-bag-close]")?.click()`);
  await wait(200);

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await wait(200);
  await evalPage(cdp, `document.querySelector("[data-bag-link]").click()`);
  await wait(300);
  const drawerDesktop = await evalPage(cdp, metricsExpr("[data-bag-drawer-list]"));

  const phase = process.env.F05_PHASE || "after-css";
  const report = {
    phase,
    page,
    drawerMobile,
    drawerDesktop,
  };
  const file = path.join(outDir, `overflow-${phase}.json`);
  fs.writeFileSync(file, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  cdp.close();
} finally {
  chrome.kill();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* ignore */ }
}
