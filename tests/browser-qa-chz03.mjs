import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "evidence", "chz-03");
const baseURL = process.env.CHIEZUE_URL || "http://127.0.0.1:4173";
const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = Number(process.env.CHROME_DEBUG_PORT || 9225);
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

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-qa3-"));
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
  const failed = [];
  const canceled = [];
  cdp.events; // keep reference
  const origSend = cdp.send.bind(cdp);
  // parse loading failed after navigate via events array
  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(1600);

  const names = ["origin", "reflection", "cosmos", "light"];
  const expected = [
    { name: "Anillo flor de frailejón", launch: "417568" },
    { name: "Anillo espejo de laguna", launch: "406219" },
    { name: "Anillo luna llena", launch: "389642" },
    { name: "Dije sol de sabana", launch: "421132" },
  ];

  await origSend("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const desktop = [];
  for (let i = 0; i < 4; i += 1) {
    await evalPage(cdp, `document.querySelector('[data-scene-index="${i}"]').click()`);
    await wait(900);
    const info = await evalPage(cdp, `({name:document.querySelector("[data-scene-name]")?.textContent.trim(),launch:document.querySelector("[data-scene-price-launch]")?.getAttribute("data-price-cop"),theme:document.querySelector(".hero")?.dataset.scene,placeholder:document.querySelector("[data-scene-product]")?.getAttribute("data-placeholder")})`);
    const shot = await origSend("Page.captureScreenshot", { format: "png", fromSurface: true });
    const file = `desktop-${names[i]}.png`;
    fs.writeFileSync(path.join(outDir, file), Buffer.from(shot.data, "base64"));
    desktop.push({ ...info, file, match: info.name === expected[i].name && info.launch === expected[i].launch });
  }

  await origSend("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  const mobile = [];
  for (let i = 0; i < 4; i += 1) {
    await evalPage(cdp, `document.querySelector('[data-scene-index="${i}"]').click()`);
    await wait(700);
    const shot = await origSend("Page.captureScreenshot", { format: "png", fromSurface: true });
    const file = `mobile-${names[i]}.png`;
    fs.writeFileSync(path.join(outDir, file), Buffer.from(shot.data, "base64"));
    mobile.push(file);
  }

  const prevTest = await evalPage(cdp, `(async()=>{document.querySelector("[data-scene-index='1']").click();await new Promise(r=>setTimeout(r,200));document.querySelector("[data-scene-prev]").click();await new Promise(r=>setTimeout(r,800));return document.querySelector("[data-scene-name]")?.textContent.trim();})()`);

  const keys = await evalPage(cdp, `(async()=>{
    const el=document.querySelector("[data-scene-next]");
    el.focus();
    const fire=(key)=>{el.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true,cancelable:true}));};
    fire("End"); await new Promise(r=>setTimeout(r,800));
    const endName=document.querySelector("[data-scene-name]")?.textContent.trim();
    fire("Home"); await new Promise(r=>setTimeout(r,800));
    const homeName=document.querySelector("[data-scene-name]")?.textContent.trim();
    fire("ArrowRight"); await new Promise(r=>setTimeout(r,800));
    const right=document.querySelector("[data-scene-name]")?.textContent.trim();
    fire("ArrowLeft"); await new Promise(r=>setTimeout(r,800));
    const left=document.querySelector("[data-scene-name]")?.textContent.trim();
    return {endName,homeName,right,left};
  })()`);

  const rapid10 = await evalPage(cdp, `(async()=>{const n=document.querySelector("[data-scene-next]");for(let i=0;i<10;i++) n.click();await new Promise(r=>setTimeout(r,900));return {name:document.querySelector("[data-scene-name]")?.textContent.trim(),launch:document.querySelector("[data-scene-price-launch]")?.getAttribute("data-price-cop"),current:document.querySelector("[aria-current='true']")?.getAttribute("data-scene-index")};})()`);
  const rapid30 = await evalPage(cdp, `(async()=>{const n=document.querySelector("[data-scene-next]");for(let i=0;i<30;i++) n.click();await new Promise(r=>setTimeout(r,900));return {name:document.querySelector("[data-scene-name]")?.textContent.trim(),launch:document.querySelector("[data-scene-price-launch]")?.getAttribute("data-price-cop"),current:document.querySelector("[aria-current='true']")?.getAttribute("data-scene-index")};})()`);

  const menu = await evalPage(cdp, `(()=>{const t=document.querySelector("[data-nav-toggle]");const nav=document.querySelector("[data-nav]");if(getComputedStyle(t).display==="none") return {skipped:true};t.click();const opened=nav.classList.contains("is-open");document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));const closed=!nav.classList.contains("is-open");const focus=document.activeElement===t;if(!closed) t.click();return {opened,closed,focus};})()`);

  const overflow = [];
  for (const [w,h] of [[360,800],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[1920,1080]]) {
    await origSend("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await wait(180);
    overflow.push(await evalPage(cdp, `({w:innerWidth,h:innerHeight,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,overflowX:document.documentElement.scrollWidth>document.documentElement.clientWidth+1})`));
  }

  await origSend("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await origSend("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });

  const swipe = await evalPage(cdp, `(async()=>{
    const zone=document.querySelector("[data-layer='product']");
    const before=document.querySelector("[data-scene-name]")?.textContent.trim();
    const fire=(type,x,y)=>zone.dispatchEvent(new PointerEvent(type,{
      pointerId:9, pointerType:"touch", isPrimary:true, clientX:x, clientY:y, bubbles:true, cancelable:true
    }));
    fire("pointerdown", 280, 220);
    fire("pointermove", 120, 224);
    fire("pointerup", 110, 226);
    await new Promise(r=>setTimeout(r,900));
    return {before, after:document.querySelector("[data-scene-name]")?.textContent.trim()};
  })()`);

  const reveal = await evalPage(cdp, `(async()=>{
    document.querySelectorAll("[data-scroll-reveal]").forEach((n)=>n.scrollIntoView({block:"center"}));
    window.dispatchEvent(new Event("scroll"));
    await new Promise(r=>setTimeout(r,400));
    return {
      count: document.querySelectorAll("[data-scroll-reveal]").length,
      revealed: document.querySelectorAll("[data-scroll-reveal].is-revealed").length
    };
  })()`);

  await origSend("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const reduced = await evalPage(cdp, `(async()=>{const ok=matchMedia("(prefers-reduced-motion: reduce)").matches;document.querySelector('[data-scene-index="3"]').click();await new Promise(r=>setTimeout(r,200));return {ok,name:document.querySelector("[data-scene-name]")?.textContent.trim()};})()`);

  const networkFailed = cdp.events.filter((e) => e.method === "Network.loadingFailed").map((e) => ({
    canceled: e.params?.canceled,
    error: e.params?.errorText,
  }));
  networkFailed.forEach((item) => (item.canceled ? canceled : failed).push(item));

  const jsonFallback = await (async () => {
    try {
      await origSend("Fetch.enable", { patterns: [{ urlPattern: "*scenes.json*" }] });
      await origSend("Page.navigate", { url: `${baseURL}/index.html?jsonfail=1` });
      await wait(400);
      const paused = cdp.events.filter((e) => e.method === "Fetch.requestPaused").pop();
      if (paused?.params?.requestId) {
        await origSend("Fetch.failRequest", { requestId: paused.params.requestId, errorReason: "Failed" });
      }
      await wait(900);
      const name = await evalPage(cdp, `document.querySelector("[data-scene-name]")?.textContent.trim()`);
      await origSend("Fetch.disable");
      return { name, failedJson: Boolean(paused) };
    } catch (error) {
      return { error: String(error), status: "NOT RUN" };
    }
  })();

  const consoleErrors = cdp.events
    .filter((e) => e.method === "Runtime.exceptionThrown" || (e.method === "Log.entryAdded" && e.params?.entry?.level === "error"))
    .map((e) => e.params?.exceptionDetails?.text || e.params?.entry?.text);
  const unexpectedConsole = consoleErrors.filter((text) => !String(text).includes("ERR_FAILED"));

  const syncOk = desktop.every((item) => item.match);
  const overflowFail = overflow.filter((item) => item.overflowX);
  const prevOk = Boolean(prevTest?.includes("frailejón"));
  const keysOk = keys?.endName?.includes("sol de sabana") && keys?.homeName?.includes("frailejón") && keys?.right?.includes("espejo") && keys?.left?.includes("frailejón");
  const rapidOk = rapid10?.name && rapid30?.name && rapid10.launch && rapid30.launch;
  const menuOk = menu?.skipped || (menu?.opened && menu?.closed);
  const reducedOk = reduced?.ok && reduced?.name?.includes("sol de sabana");
  const status = syncOk && overflowFail.length === 0 && unexpectedConsole.length === 0 && failed.length === 0 && prevOk && keysOk && rapidOk && menuOk && reducedOk ? "PASS" : "FAIL";

  const motion = {
    prevReturnsFrailejon: prevOk,
    keys,
    keysOk,
    rapid10,
    rapid30,
    reduced,
    revealCount: reveal?.count,
    revealed: reveal?.revealed,
    menu,
    swipe,
    jsonFallback,
    visibility: "NOT RUN",
    note: "Pestaña oculta no emulada de forma fiable en este headless; preferences.js escucha visibilitychange.",
  };
  const browser = { desktop, mobile, overflow, consoleErrors, unexpectedConsole, failedRequests: failed, canceledRequests: canceled, status };
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify(browser, null, 2));
  fs.writeFileSync(path.join(outDir, "motion-results.json"), JSON.stringify(motion, null, 2));
  fs.writeFileSync(path.join(outDir, "performance-results.json"), JSON.stringify({
    status: "NOT RUN",
    note: "No se midió FPS. Metodología no ejecutada: no hay muestreo de rAF en este entorno.",
  }, null, 2));
  fs.writeFileSync(path.join(outDir, "browser-results.txt"), `status=${status}\nsync=${syncOk}\noverflowFails=${overflowFail.length}\nprev=${prevTest}\nkeys=${JSON.stringify(keys)}\nrapid10=${JSON.stringify(rapid10)}\nrapid30=${JSON.stringify(rapid30)}\n`);
  cdp.close();
  console.log(`BROWSER_QA_CHZ03 ${status}`);
  if (status !== "PASS") exitCode = 1;
} catch (error) {
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify({ status: "FAIL", error: String(error) }, null, 2));
  console.error(error);
  exitCode = 1;
} finally {
  chrome.kill();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* ignore */ }
}
process.exit(exitCode);
