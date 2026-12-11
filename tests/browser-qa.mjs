import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "evidence", "chz-01-r1");
const baseURL = process.env.CHIEZUE_URL || "http://127.0.0.1:4173";
const chromePath =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = Number(process.env.CHROME_DEBUG_PORT || 9223);

const viewports = [
  { id: "mobile-360", file: "mobile-360.png", width: 360, height: 800, mobile: true },
  { id: "mobile-390", file: "mobile-390.png", width: 390, height: 844, mobile: true },
  { id: "mobile-430", file: "mobile-430.png", width: 430, height: 932, mobile: true },
  { id: "tablet-768", file: "tablet-768.png", width: 768, height: 1024, mobile: false },
  { id: "desktop-1024", file: "desktop-1024.png", width: 1024, height: 768, mobile: false },
  { id: "desktop-1440", file: "desktop-1440.png", width: 1440, height: 900, mobile: false },
  { id: "desktop-1920", file: "desktop-1920.png", width: 1920, height: 1080, mobile: false },
];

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
    } else if (message.method) {
      events.push(message);
    }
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

if (!fs.existsSync(chromePath)) {
  const result = {
    status: "NOT_RUN",
    reason: "Chrome no encontrado en la ruta esperada. Procedimiento: abrir http://127.0.0.1:4173/ y capturar las resoluciones listadas.",
  };
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify(result, null, 2));
  console.error("BROWSER_QA NOT_RUN");
  process.exit(2);
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-qa-"));
const chrome = spawn(
  chromePath,
  [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--no-default-browser-check",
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
  if (!pageTarget?.webSocketDebuggerUrl) {
    throw new Error("No se encontró un target de página en Chrome");
  }
  const cdp = createCdp(pageTarget.webSocketDebuggerUrl);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Network.enable");
  await cdp.send("Log.enable");
  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(1200);

  const measurements = [];
  for (const vp of viewports) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: 1,
      mobile: vp.mobile,
    });
    await wait(300);
    const measured = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `(() => {
        const d = document.documentElement;
        const g = document.querySelector(".gallery-scroller");
        const h = document.querySelector(".hero");
        const img = document.querySelector(".jewel-silhouette");
        return {
          innerWidth: innerWidth,
          innerHeight: innerHeight,
          scrollWidth: d.scrollWidth,
          clientWidth: d.clientWidth,
          overflowX: d.scrollWidth > d.clientWidth + 1,
          galleryOverflowX: g ? g.scrollWidth > g.clientWidth + 1 : null,
          galleryScrollWidth: g?.scrollWidth || null,
          galleryClientWidth: g?.clientWidth || null,
          heroHeight: h ? Math.round(h.getBoundingClientRect().height) : 0,
          jewelNaturalWidth: img?.naturalWidth || 0,
          h1: document.querySelector("h1")?.textContent || null
        };
      })()`,
    });
    const shot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    fs.writeFileSync(path.join(outDir, vp.file), Buffer.from(shot.data, "base64"));
    measurements.push({ id: vp.id, screenshot: vp.file, ...measured.result.value });
  }

  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await wait(200);
  const menu = await cdp.send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => {
      const toggle = document.querySelector("[data-nav-toggle]");
      const nav = document.querySelector("[data-nav]");
      const style = toggle ? getComputedStyle(toggle).display : "none";
      if (!toggle || style === "none") {
        return { opened: false, escapeClosed: null, focusRestored: null, toggleVisible: false };
      }
      toggle.click();
      const opened = nav.classList.contains("is-open");
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      const closed = !nav.classList.contains("is-open");
      const focusRestored = document.activeElement === toggle;
      if (closed === false) toggle.click();
      toggle.click();
      return { opened, expanded, escapeClosed: closed, focusRestored, toggleVisible: true };
    })()`,
  });
  const menuShot = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(outDir, "mobile-menu-open.png"), Buffer.from(menuShot.data, "base64"));

  const pending = await cdp.send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => {
      const before = location.href;
      document.querySelector("[data-pending-page]")?.click();
      return { stayed: location.href === before, href: location.href };
    })()`,
  });

  const reduced = await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const reducedMatch = await cdp.send("Runtime.evaluate", {
    returnByValue: true,
    expression: "window.matchMedia('(prefers-reduced-motion: reduce)').matches",
  });

  const consoleErrors = cdp.events
    .filter((item) => item.method === "Runtime.exceptionThrown" || (item.method === "Log.entryAdded" && item.params?.entry?.level === "error"))
    .map((item) => item.params?.exceptionDetails?.text || item.params?.entry?.text);
  const failedRequests = cdp.events
    .filter((item) => item.method === "Network.loadingFailed")
    .map((item) => ({ url: item.params?.requestId, error: item.params?.errorText }));

  const overflowFail = measurements.filter((item) => item.overflowX);
  const result = {
    status: overflowFail.length === 0 && measurements.every((item) => item.jewelNaturalWidth > 0) ? "PASS" : "FAIL",
    tool: "Google Chrome headless CDP",
    chromePath,
    baseURL,
    measurements,
    menu: menu.result.value,
    pendingLinksStayOnPage: pending.result.value.stayed,
    prefersReducedMotion: reducedMatch.result.value,
    emulation: reduced,
    consoleErrors,
    failedRequests,
    visualReferenceFidelity: fs.existsSync(path.join(root, "referencias")) ? "PENDING_HUMAN_REVIEW" : "NOT_VERIFIABLE",
  };
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify(result, null, 2));
  fs.writeFileSync(
    path.join(outDir, "browser-results.txt"),
    measurements
      .map(
        (item) =>
          `${item.id}: ${item.innerWidth}x${item.innerHeight} scrollWidth=${item.scrollWidth} clientWidth=${item.clientWidth} overflowX=${item.overflowX} galleryScroll=${item.galleryOverflowX} jewel=${item.jewelNaturalWidth}`
      )
      .join("\n") +
      `\nmenu=${JSON.stringify(menu.result.value)}\npendingStay=${pending.result.value.stayed}\nstatus=${result.status}\n`
  );
  cdp.close();
  console.log(`BROWSER_QA ${result.status}`);
  if (result.status !== "PASS") exitCode = 1;
} catch (error) {
  fs.writeFileSync(
    path.join(outDir, "browser-results.json"),
    JSON.stringify({ status: "FAIL", error: String(error) }, null, 2)
  );
  console.error(error);
  exitCode = 1;
} finally {
  chrome.kill();
}

process.exit(exitCode);
