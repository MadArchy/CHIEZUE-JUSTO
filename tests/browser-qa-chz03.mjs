import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = process.env.CHIEZUE_EVIDENCE_DIR
  ? path.resolve(process.env.CHIEZUE_EVIDENCE_DIR)
  : path.join(root, "evidence", "chz-03-r1");
const baseURL = process.env.CHIEZUE_URL || "http://127.0.0.1:4173";
const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = Number(process.env.CHROME_DEBUG_PORT || 9226);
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

async function swipe(cdp, { x, y, dx, dy, steps = 8 }) {
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y, id: 1 }],
  });
  for (let i = 1; i <= steps; i += 1) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{
        x: x + (dx * i) / steps,
        y: y + (dy * i) / steps,
        id: 1,
      }],
    });
    await wait(16);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

const expected = [
  { name: "Anillo flor de frailejón", launch: "417568" },
  { name: "Anillo espejo de laguna", launch: "406219" },
  { name: "Anillo luna llena", launch: "389642" },
  { name: "Dije sol de sabana", launch: "421132" },
];
const names = ["origin", "reflection", "cosmos", "light"];

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-qa3r1-"));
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

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(1800);

  const init = await evalPage(cdp, `({
    jsMotion: document.documentElement.classList.contains("js-motion"),
    status: document.documentElement.dataset.motionStatus,
    attachedAttr: document.documentElement.dataset.motionAttached,
    attachedState: null
  })`);
  init.attachedState = await evalPage(cdp, `document.documentElement.dataset.motionAttached`);

  if (!init.jsMotion || init.status !== "ready" || init.attachedAttr !== "true") {
    throw new Error(`Motion Engine not initialized: ${JSON.stringify(init)}`);
  }

  const animationSample = await evalPage(cdp, `(async()=>{
    const jewel=document.querySelector(".jewel-frame");
    document.querySelector("[data-scene-next]").click();
    await new Promise(r=>setTimeout(r,180));
    const mid={
      transitioning: document.querySelector(".hero")?.classList.contains("is-transitioning"),
      animations: (jewel?.getAnimations?.()||[]).map(a=>({playState:a.playState})),
      opacity: getComputedStyle(jewel).opacity,
      layerAnims: (document.querySelector("[data-layer='landscape']")?.getAnimations?.()||[]).length
    };
    await new Promise(r=>setTimeout(r,1100));
    const end={
      transitioning: document.querySelector(".hero")?.classList.contains("is-transitioning"),
      leftover: (jewel?.getAnimations?.()||[]).filter(a=>a.playState==="running").length,
      opacity: getComputedStyle(jewel).opacity,
      transform: getComputedStyle(jewel).transform,
      name: document.querySelector("[data-scene-name]")?.textContent.trim()
    };
    return {mid,end};
  })()`);

  const desktop = [];
  for (let i = 0; i < 4; i += 1) {
    await evalPage(cdp, `document.querySelector('[data-scene-index="${i}"]').click()`);
    await wait(1200);
    const info = await evalPage(cdp, `({
      name: document.querySelector("[data-scene-name]")?.textContent.trim(),
      launch: document.querySelector("[data-scene-price-launch]")?.getAttribute("data-price-cop"),
      material: document.querySelector("[data-scene-material]")?.textContent.trim(),
      theme: document.querySelector(".hero")?.dataset.scene,
      opacity: getComputedStyle(document.querySelector(".jewel-frame")).opacity,
      transitioning: document.querySelector(".hero")?.classList.contains("is-transitioning"),
      status: document.documentElement.dataset.motionStatus
    })`);
    const shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const file = `desktop-${names[i]}.png`;
    fs.writeFileSync(path.join(outDir, file), Buffer.from(shot.data, "base64"));
    desktop.push({
      ...info,
      file,
      match: info.name === expected[i].name && info.launch === expected[i].launch && info.opacity === "1" && !info.transitioning,
    });
  }

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  const mobile = [];
  for (let i = 0; i < 4; i += 1) {
    await evalPage(cdp, `document.querySelector('[data-scene-index="${i}"]').click()`);
    await wait(900);
    const shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const file = `mobile-${names[i]}.png`;
    fs.writeFileSync(path.join(outDir, file), Buffer.from(shot.data, "base64"));
    mobile.push(file);
  }

  await evalPage(cdp, `document.querySelector('[data-scene-index="0"]').click()`);
  await wait(900);

  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  const zone = await evalPage(cdp, `(()=>{const r=document.querySelector("[data-layer='product']").getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)};})()`);

  const beforeLeft = await evalPage(cdp, `document.querySelector("[data-scene-name]")?.textContent.trim()`);
  await swipe(cdp, { x: zone.x, y: zone.y, dx: -160, dy: 4 });
  await wait(1200);
  const afterLeft = await evalPage(cdp, `document.querySelector("[data-scene-name]")?.textContent.trim()`);

  await swipe(cdp, { x: zone.x, y: zone.y, dx: 160, dy: 4 });
  await wait(1200);
  const afterRight = await evalPage(cdp, `document.querySelector("[data-scene-name]")?.textContent.trim()`);

  const scrollBefore = await evalPage(cdp, `({name:document.querySelector("[data-scene-name]")?.textContent.trim(),y:scrollY})`);
  await swipe(cdp, { x: zone.x, y: zone.y, dx: 6, dy: -160 });
  await wait(400);
  const scrollAfter = await evalPage(cdp, `({name:document.querySelector("[data-scene-name]")?.textContent.trim(),y:scrollY})`);

  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: zone.x, y: zone.y, id: 2 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: zone.x - 80, y: zone.y, id: 2 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
  await wait(400);
  const afterCancel = await evalPage(cdp, `document.querySelector("[data-scene-name]")?.textContent.trim()`);

  const controlAfterTouch = await evalPage(cdp, `(async()=>{
    document.querySelector("[data-scene-next]").click();
    await new Promise(r=>setTimeout(r,1100));
    return document.querySelector("[data-scene-name]")?.textContent.trim();
  })()`);

  const gesture = {
    coordinates: zone,
    displacement: { left: { dx: -160, dy: 4 }, right: { dx: 160, dy: 4 }, vertical: { dx: 6, dy: -160 } },
    beforeLeft,
    afterLeft,
    afterRight,
    scrollBefore,
    scrollAfter,
    afterCancel,
    controlAfterTouch,
    engine: await evalPage(cdp, `document.documentElement.dataset.motionStatus`),
    horizontalNext: afterLeft === expected[1].name,
    horizontalPrev: afterRight === expected[0].name,
    verticalPreserved: scrollAfter.name === scrollBefore.name,
    cancelPreserved: afterCancel === scrollAfter.name || afterCancel === scrollBefore.name,
  };

  await evalPage(cdp, `window.scrollTo(0,0)`);
  await wait(200);
  const zoneReduced = await evalPage(cdp, `(()=>{const r=document.querySelector("[data-layer='product']").getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)};})()`);
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await wait(200);
  const reducedStart = await evalPage(cdp, `document.querySelector("[data-scene-name]")?.textContent.trim()`);
  await swipe(cdp, { x: zoneReduced.x, y: zoneReduced.y, dx: -160, dy: 2 });
  await wait(400);
  const reducedAfterSwipe = await evalPage(cdp, `document.querySelector("[data-scene-name]")?.textContent.trim()`);
  gesture.reduced = { reducedStart, reducedAfterSwipe, changed: reducedAfterSwipe !== reducedStart, zone: zoneReduced };

  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await wait(200);

  const reveal = [];
  const revealNodes = await evalPage(cdp, `[...document.querySelectorAll("[data-scroll-reveal]")].map((n,i)=>({i,id:n.getAttribute("aria-labelledby")}))`);
  for (let i = 0; i < revealNodes.length; i += 1) {
    await evalPage(cdp, `document.querySelectorAll("[data-scroll-reveal]")[${i}].scrollIntoView({behavior:"instant",block:"center"}); window.dispatchEvent(new Event("scroll"));`);
    await wait(180);
    reveal.push(await evalPage(cdp, `(()=>{const n=document.querySelectorAll("[data-scroll-reveal]")[${i}]; const cs=getComputedStyle(n); return {id:n.getAttribute("aria-labelledby"), revealed:n.classList.contains("is-revealed"), opacity:cs.opacity, visibility:cs.visibility};})()`));
  }

  const prevTest = await evalPage(cdp, `(async()=>{document.querySelector("[data-scene-index='1']").click();await new Promise(r=>setTimeout(r,1100));document.querySelector("[data-scene-prev]").click();await new Promise(r=>setTimeout(r,1100));return {name:document.querySelector("[data-scene-name]")?.textContent.trim(),opacity:getComputedStyle(document.querySelector(".jewel-frame")).opacity};})()`);

  const keys = await evalPage(cdp, `(async()=>{
    const el=document.querySelector("[data-scene-next]");
    el.focus();
    const fire=(key)=>{el.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true,cancelable:true}));};
    fire("End"); await new Promise(r=>setTimeout(r,1100));
    const endName=document.querySelector("[data-scene-name]")?.textContent.trim();
    fire("Home"); await new Promise(r=>setTimeout(r,1100));
    const homeName=document.querySelector("[data-scene-name]")?.textContent.trim();
    fire("ArrowRight"); await new Promise(r=>setTimeout(r,1100));
    const right=document.querySelector("[data-scene-name]")?.textContent.trim();
    fire("ArrowLeft"); await new Promise(r=>setTimeout(r,1100));
    const left=document.querySelector("[data-scene-name]")?.textContent.trim();
    return {endName,homeName,right,left};
  })()`);

  const rapid10 = await evalPage(cdp, `(async()=>{const n=document.querySelector("[data-scene-next]");for(let i=0;i<10;i++) n.click();await new Promise(r=>setTimeout(r,1200));return {name:document.querySelector("[data-scene-name]")?.textContent.trim(),launch:document.querySelector("[data-scene-price-launch]")?.getAttribute("data-price-cop"),material:document.querySelector("[data-scene-material]")?.textContent.trim(),opacity:getComputedStyle(document.querySelector(".jewel-frame")).opacity,leftover:(document.querySelector(".jewel-frame").getAnimations()||[]).filter(a=>a.playState==="running").length,current:document.querySelector("[aria-current='true']")?.getAttribute("data-scene-index")};})()`);
  const rapid30 = await evalPage(cdp, `(async()=>{const n=document.querySelector("[data-scene-next]");for(let i=0;i<30;i++) n.click();await new Promise(r=>setTimeout(r,1200));return {name:document.querySelector("[data-scene-name]")?.textContent.trim(),launch:document.querySelector("[data-scene-price-launch]")?.getAttribute("data-price-cop"),opacity:getComputedStyle(document.querySelector(".jewel-frame")).opacity,leftover:(document.querySelector(".jewel-frame").getAnimations()||[]).filter(a=>a.playState==="running").length,current:document.querySelector("[aria-current='true']")?.getAttribute("data-scene-index")};})()`);

  const alternate = await evalPage(cdp, `(async()=>{
    const prev=document.querySelector("[data-scene-prev]");
    const next=document.querySelector("[data-scene-next]");
    for(let i=0;i<8;i++) (i%2?prev:next).click();
    await new Promise(r=>setTimeout(r,1200));
    return {name:document.querySelector("[data-scene-name]")?.textContent.trim(),launch:document.querySelector("[data-scene-price-launch]")?.getAttribute("data-price-cop"),opacity:getComputedStyle(document.querySelector(".jewel-frame")).opacity};
  })()`);

  const sameScene = await evalPage(cdp, `(async()=>{
    const i=Number(document.querySelector("[aria-current='true']")?.getAttribute("data-scene-index"));
    document.querySelector('[data-scene-index="'+i+'"]').click();
    await new Promise(r=>setTimeout(r,400));
    return {name:document.querySelector("[data-scene-name]")?.textContent.trim(),opacity:getComputedStyle(document.querySelector(".jewel-frame")).opacity};
  })()`);

  await evalPage(cdp, `document.querySelector("[data-scene-next]").click()`);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 768, height: 1024, deviceScaleFactor: 1, mobile: false });
  await wait(1200);
  const resized = await evalPage(cdp, `({name:document.querySelector("[data-scene-name]")?.textContent.trim(),opacity:getComputedStyle(document.querySelector(".jewel-frame")).opacity,status:document.documentElement.dataset.motionStatus})`);

  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const reduced = await evalPage(cdp, `(async()=>{
    document.querySelector('[data-scene-index="3"]').click();
    await new Promise(r=>setTimeout(r,250));
    return {ok:matchMedia("(prefers-reduced-motion: reduce)").matches,name:document.querySelector("[data-scene-name]")?.textContent.trim(),opacity:getComputedStyle(document.querySelector(".jewel-frame")).opacity,anims:(document.querySelector(".jewel-frame").getAnimations()||[]).length};
  })()`);

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  const menu = await evalPage(cdp, `(()=>{const t=document.querySelector("[data-nav-toggle]");const nav=document.querySelector("[data-nav]");if(getComputedStyle(t).display==="none") return {skipped:true};t.click();const opened=nav.classList.contains("is-open");document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));const closed=!nav.classList.contains("is-open");const focus=document.activeElement===t;if(!closed) t.click();return {opened,closed,focus};})()`);

  const overflow = [];
  for (const [w, h] of [[360, 800], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await wait(180);
    overflow.push(await evalPage(cdp, `({w:innerWidth,h:innerHeight,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,overflowX:document.documentElement.scrollWidth>document.documentElement.clientWidth+1})`));
  }

  const networkFailed = cdp.events.filter((e) => e.method === "Network.loadingFailed").map((e) => ({
    canceled: e.params?.canceled,
    error: e.params?.errorText,
  }));
  networkFailed.forEach((item) => (item.canceled ? canceled : failed).push(item));

  const jsonFallback = await (async () => {
    try {
      await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "*scenes.json*" }] });
      await cdp.send("Page.navigate", { url: `${baseURL}/index.html?jsonfail=1` });
      await wait(500);
      const paused = cdp.events.filter((e) => e.method === "Fetch.requestPaused").pop();
      if (paused?.params?.requestId) {
        await cdp.send("Fetch.failRequest", { requestId: paused.params.requestId, errorReason: "Failed" });
      }
      await wait(1000);
      const snapshot = await evalPage(cdp, `({status:document.documentElement.dataset.motionStatus,jsMotion:document.documentElement.classList.contains("js-motion"),name:document.querySelector("[data-scene-name]")?.textContent.trim()})`);
      await cdp.send("Fetch.disable");
      return { ...snapshot, failedJson: Boolean(paused) };
    } catch (error) {
      return { error: String(error), status: "NOT RUN" };
    }
  })();

  await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: "window.IntersectionObserver = undefined;" });
  await cdp.send("Page.navigate", { url: `${baseURL}/index.html?no-io=1` });
  await wait(1600);
  const noObserver = await evalPage(cdp, `({status:document.documentElement.dataset.motionStatus,revealed:[...document.querySelectorAll("[data-scroll-reveal]")].every(n=>n.classList.contains("is-revealed")||getComputedStyle(n).opacity==="1"),jsMotion:document.documentElement.classList.contains("js-motion")})`);

  await cdp.send("Page.navigate", { url: `${baseURL}/404.html` });
  await wait(900);
  const page404 = await evalPage(cdp, `({status:document.documentElement.dataset.motionStatus,jsMotion:document.documentElement.classList.contains("js-motion"),h1:document.querySelector("h1")?.textContent.trim()})`);

  const consoleErrors = cdp.events
    .filter((e) => e.method === "Runtime.exceptionThrown" || (e.method === "Log.entryAdded" && e.params?.entry?.level === "error"))
    .map((e) => e.params?.exceptionDetails?.text || e.params?.entry?.text);
  const unexpectedConsole = consoleErrors.filter((text) => !String(text).includes("ERR_FAILED") && !String(text).includes("scenes.json"));

  const syncOk = desktop.every((item) => item.match);
  const overflowFail = overflow.filter((item) => item.overflowX);
  const animOk = animationSample?.mid?.animations?.length > 0 && animationSample?.end?.opacity === "1" && animationSample?.end?.transitioning === false;
  const gestureOk = gesture.horizontalNext && gesture.horizontalPrev && gesture.verticalPreserved && gesture.reduced?.changed;
  const revealOk = reveal.length === 4 && reveal.every((item) => item.revealed && item.opacity === "1");
  const prevOk = Boolean(prevTest?.name?.includes("frailejón") && prevTest.opacity === "1");
  const keysOk = keys?.endName?.includes("sol de sabana") && keys?.homeName?.includes("frailejón") && keys?.right?.includes("espejo") && keys?.left?.includes("frailejón");
  const rapidOk = rapid10?.opacity === "1" && rapid30?.opacity === "1" && rapid10.launch && rapid30.launch;
  const menuOk = menu?.skipped || (menu?.opened && menu?.closed);
  const reducedOk = reduced?.ok && reduced?.name?.includes("sol de sabana") && reduced.opacity === "1";
  const initOk = init.jsMotion && init.status === "ready";

  const status = initOk && animOk && syncOk && overflowFail.length === 0 && unexpectedConsole.length === 0 && failed.length === 0 && prevOk && keysOk && rapidOk && menuOk && reducedOk && gestureOk && revealOk ? "PASS" : "FAIL";

  const initialization = { init, animationSample, animOk, initOk };
  const motion = { prevTest, keys, keysOk, rapid10, rapid30, alternate, sameScene, resized, reduced, reveal };
  const browser = { desktop, mobile, overflow, consoleErrors, unexpectedConsole, failedRequests: failed, canceledRequests: canceled, status };

  const initPath = path.join(outDir, "initialization-results.json");
  let previousInit = {};
  if (fs.existsSync(initPath)) {
    previousInit = JSON.parse(fs.readFileSync(initPath, "utf8"));
  }
  fs.writeFileSync(initPath, JSON.stringify({
    ...previousInit,
    runtime: initialization,
  }, null, 2));
  fs.writeFileSync(path.join(outDir, "motion-results.json"), JSON.stringify(motion, null, 2));
  fs.writeFileSync(path.join(outDir, "gesture-results.json"), JSON.stringify(gesture, null, 2));
  fs.writeFileSync(path.join(outDir, "scroll-reveal-results.json"), JSON.stringify({ reveal, revealOk, noObserver }, null, 2));
  fs.writeFileSync(path.join(outDir, "concurrency-results.json"), JSON.stringify({ rapid10, rapid30, alternate, sameScene, resized }, null, 2));
  fs.writeFileSync(path.join(outDir, "fallback-results.json"), JSON.stringify({ jsonFallback, noObserver, page404 }, null, 2));
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify(browser, null, 2));
  fs.writeFileSync(path.join(outDir, "browser-results.txt"), `status=${status}\ninit=${JSON.stringify(init)}\nanimOk=${animOk}\ngestureOk=${gestureOk}\nrevealOk=${revealOk}\n`);
  cdp.close();
  console.log(`BROWSER_QA_CHZ03 ${status}`);
  if (!initOk) console.log("init", init);
  if (!animOk) console.log("anim", animationSample);
  if (!gestureOk) console.log("gesture", gesture);
  if (!revealOk) console.log("reveal", reveal);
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
