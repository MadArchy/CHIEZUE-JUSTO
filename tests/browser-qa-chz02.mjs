import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "evidence", "chz-02");
const baseURL = process.env.CHIEZUE_URL || "http://127.0.0.1:4173";
const chromePath =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = Number(process.env.CHROME_DEBUG_PORT || 9224);

fs.mkdirSync(outDir, { recursive: true });

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForDebugger() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return res.json();
    } catch {
      /* retry */
    }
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
    close() {
      ws.close();
    },
  };
}

async function evalPage(cdp, expression) {
  const result = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  return result.result.value;
}

if (!fs.existsSync(chromePath)) {
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify({ status: "NOT_RUN", reason: "Chrome missing" }, null, 2));
  process.exit(2);
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-qa2-"));
const chrome = spawn(
  chromePath,
  [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--disable-extensions",
    "--headless=new",
    "--disable-gpu",
    "about:blank",
  ],
  { stdio: "ignore" }
);

let exitCode = 0;
try {
  await waitForDebugger();
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((res) => res.json());
  const pageTarget = targets.find((item) => item.type === "page") || targets[0];
  const cdp = createCdp(pageTarget.webSocketDebuggerUrl);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Network.enable");
  await cdp.send("Log.enable");
  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(1500);

  const initial = await evalPage(
    cdp,
    `({ name: document.querySelector("[data-scene-name]")?.textContent, scene: document.querySelector(".hero")?.dataset.scene, price: document.querySelector("[data-scene-price-launch]")?.getAttribute("data-price-cop") })`
  );

  const scenes = [];
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  for (let i = 0; i < 4; i += 1) {
    await evalPage(cdp, `document.querySelector('[data-scene-index="${i}"]').click()`);
    await wait(500);
    const info = await evalPage(
      cdp,
      `({
        index: i,
        name: document.querySelector("[data-scene-name]")?.textContent.trim(),
        material: document.querySelector("[data-scene-material]")?.textContent.trim(),
        launch: document.querySelector("[data-scene-price-launch]")?.getAttribute("data-price-cop"),
        regular: document.querySelector("[data-scene-price-regular]")?.getAttribute("data-price-cop"),
        theme: document.querySelector(".hero")?.dataset.scene,
        id: document.querySelector(".hero")?.dataset.sceneId,
        current: document.querySelector("[data-scene-index][aria-current='true']")?.getAttribute("data-scene-index"),
        placeholder: document.querySelector("[data-scene-product]")?.getAttribute("data-placeholder"),
        jewel: document.querySelector("[data-scene-product]")?.naturalWidth
      })`.replace("index: i", `index: ${i}`)
    );
    const shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const file = `scene-0${i + 1}-desktop.png`;
    fs.writeFileSync(path.join(outDir, file), Buffer.from(shot.data, "base64"));
    scenes.push({ ...info, screenshot: file });
  }

  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  for (let i = 0; i < 4; i += 1) {
    await evalPage(cdp, `document.querySelector('[data-scene-index="${i}"]').click()`);
    await wait(400);
    const shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    fs.writeFileSync(path.join(outDir, `scene-0${i + 1}-mobile.png`), Buffer.from(shot.data, "base64"));
  }

  const rapid = await evalPage(
    cdp,
    `(async () => {
      const next = document.querySelector("[data-scene-next]");
      for (let n = 0; n < 10; n += 1) next.click();
      await new Promise((r) => setTimeout(r, 700));
      return {
        name: document.querySelector("[data-scene-name]")?.textContent.trim(),
        launch: document.querySelector("[data-scene-price-launch]")?.getAttribute("data-price-cop"),
        theme: document.querySelector(".hero")?.dataset.scene,
        current: document.querySelector("[aria-current='true']")?.getAttribute("data-scene-index")
      };
    })()`
  );

  const viewports = [
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ];
  const overflow = [];
  for (const [width, height] of viewports) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 768,
    });
    await wait(200);
    overflow.push(
      await evalPage(
        cdp,
        `({ width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 })`
      )
    );
  }

  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const reduced = await evalPage(cdp, "matchMedia('(prefers-reduced-motion: reduce)').matches");
  await evalPage(cdp, `document.querySelector('[data-scene-index="2"]').click()`);
  await wait(200);
  const reducedScene = await evalPage(cdp, `document.querySelector("[data-scene-name]")?.textContent.trim()`);

  const consoleErrors = cdp.events
    .filter((item) => item.method === "Runtime.exceptionThrown" || (item.method === "Log.entryAdded" && item.params?.entry?.level === "error"))
    .map((item) => item.params?.exceptionDetails?.text || item.params?.entry?.text);

  const expected = [
    { name: "Anillo flor de frailejón", launch: "417568", theme: "frailejon" },
    { name: "Anillo espejo de laguna", launch: "406219", theme: "laguna" },
    { name: "Anillo luna llena", launch: "389642", theme: "luna" },
    { name: "Dije sol de sabana", launch: "421132", theme: "sol" },
  ];
  const syncOk = scenes.every((item, index) => item.name === expected[index].name && item.launch === expected[index].launch && item.theme === expected[index].theme);
  const overflowFail = overflow.filter((item) => item.overflowX);
  const status = syncOk && overflowFail.length === 0 && initial.name.includes("frailejón") ? "PASS" : "FAIL";

  const result = {
    status,
    initial,
    scenes,
    rapidClicks: rapid,
    overflow,
    reducedMotion: { matches: reduced, sceneAfterJump: reducedScene },
    consoleErrors,
    visualReferenceFidelity: fs.existsSync(path.join(root, "referencias")) ? "PENDING_HUMAN_REVIEW" : "NOT_VERIFIABLE",
  };
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify(result, null, 2));
  fs.writeFileSync(
    path.join(outDir, "browser-results.txt"),
    scenes.map((item) => `${item.index} ${item.theme} ${item.name} ${item.launch}/${item.regular}`).join("\n") +
      `\noverflowFails=${overflowFail.length}\nrapid=${JSON.stringify(rapid)}\nstatus=${status}\n`
  );
  cdp.close();
  console.log(`BROWSER_QA_CHZ02 ${status}`);
  if (status !== "PASS") exitCode = 1;
} catch (error) {
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify({ status: "FAIL", error: String(error) }, null, 2));
  console.error(error);
  exitCode = 1;
} finally {
  chrome.kill();
}

process.exit(exitCode);
