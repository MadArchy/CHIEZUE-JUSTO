import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { launchChrome, evalPage, wait } from "./lib/cdp.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "evidence", "chz-07");
fs.mkdirSync(outDir, { recursive: true });
const portHttp = Number(process.env.PERF_PORT || 4179);
const baseURL = `http://127.0.0.1:${portHttp}`;
const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const chromePort = Number(process.env.CHROME_DEBUG_PORT_PERF || 9253);

const server = spawn(process.execPath, [path.join(root, "tests/dev-server.mjs")], {
  env: { ...process.env, PORT: String(portHttp) },
  stdio: "ignore",
});
await wait(700);

function envInfo() {
  return {
    platform: process.platform,
    release: os.release(),
    cpus: os.cpus().map((c) => c.model),
    cpuCount: os.cpus().length,
    totalMemMB: Math.round(os.totalmem() / 1024 / 1024),
    freeMemMB: Math.round(os.freemem() / 1024 / 1024),
    placeholders: true,
    cache: "disabled via cache-bust query",
    network: "localhost",
  };
}

async function measurePage(cdp, url, label) {
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Performance.enable");
  await cdp.send("Page.navigate", { url });
  await wait(2500);
  const paint = await evalPage(cdp, `({
    paint: performance.getEntriesByType("paint").map(e => ({name:e.name, startTime:e.startTime})),
    nav: performance.getEntriesByType("navigation")[0] && {
      ttfb: performance.getEntriesByType("navigation")[0].responseStart,
      dcl: performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd,
      load: performance.getEntriesByType("navigation")[0].loadEventEnd,
      transferSize: performance.getEntriesByType("navigation")[0].transferSize,
      encoded: performance.getEntriesByType("navigation")[0].encodedBodySize
    },
    resources: performance.getEntriesByType("resource").length,
    lcp: performance.getEntriesByType("largest-contentful-paint").map(e => e.startTime).at(-1) || null
  })`);
  const lcpWait = await evalPage(cdp, `new Promise((resolve) => {
    let value = null;
    try {
      const po = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        value = entries.at(-1)?.startTime || value;
      });
      po.observe({ type: "largest-contentful-paint", buffered: true });
    } catch {}
    setTimeout(() => resolve(value), 800);
  })`);
  const cls = await evalPage(cdp, `new Promise((resolve) => {
    let cls = 0;
    try {
      const po = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) cls += e.value;
      });
      po.observe({ type: "layout-shift", buffered: true });
    } catch {}
    setTimeout(() => resolve(cls), 600);
  })`);
  const longTasks = await evalPage(cdp, `performance.getEntriesByType("longtask").map(e => ({start:e.startTime, dur:e.duration}))`);
  const metrics = await cdp.send("Performance.getMetrics");
  const heap = metrics.metrics?.find((m) => m.name === "JSHeapUsedSize")?.value;
  return { label, url, paint, nav: paint.nav, lcp: lcpWait || paint.lcp, cls, longTasks, heap, resources: paint.resources };
}

let chromeProc;
try {
  const { chrome, cdp } = await launchChrome({ chromePath, port: chromePort });
  chromeProc = chrome;
  const version = await fetch(`http://127.0.0.1:${chromePort}/json/version`).then((r) => r.json());
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  const runs = [];
  for (let i = 0; i < 3; i += 1) {
    runs.push(await measurePage(cdp, `${baseURL}/index.html?run=${i}`, `home-desktop-${i}`));
  }
  runs.push(await measurePage(cdp, `${baseURL}/joyeria.html?run=0`, "catalog"));
  runs.push(await measurePage(cdp, `${baseURL}/productos/anillo-flor-de-frailejon.html?run=0`, "pdp"));
  runs.push(await measurePage(cdp, `${baseURL}/bolsa.html?run=0`, "bag"));

  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: 1.6 * 1024 * 1024 / 8,
    uploadThroughput: 750 * 1024 / 8,
    connectionType: "cellular3g",
  });
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const mobileSlow = await measurePage(cdp, `${baseURL}/index.html?slow=1`, "home-mobile-slow");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  });
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(1200);
  const fps = await evalPage(cdp, `new Promise(async (resolve) => {
    const deltas = [];
    let last = performance.now();
    const btn = document.querySelector("[data-scene-next]");
    function tick(now) {
      deltas.push(now - last);
      last = now;
      if (deltas.length < 90) requestAnimationFrame(tick);
      else {
        const avg = deltas.reduce((a,b)=>a+b,0)/deltas.length;
        const slow = deltas.filter(d => d > 20).length;
        resolve({ samples: deltas.length, avgFrameMs: avg, fps: 1000/avg, slowFrames: slow, p95: [...deltas].sort((a,b)=>a-b)[Math.floor(deltas.length*0.95)] });
      }
    }
    for (let i=0;i<8;i+=1) { btn?.click(); }
    requestAnimationFrame(tick);
  })`);

  const heapStart = await evalPage(cdp, `performance.memory ? performance.memory.usedJSHeapSize : null`);
  for (let i = 0; i < 40; i += 1) {
    await evalPage(cdp, `document.querySelector("[data-scene-next]")?.click()`);
    await wait(80);
  }
  await evalPage(cdp, `for (let i=0;i<20;i++){ document.querySelector("[data-bag-link]")?.click(); document.querySelector("[data-bag-close]")?.click(); }`);
  const heapEnd = await evalPage(cdp, `performance.memory ? performance.memory.usedJSHeapSize : null`);
  const anims = await evalPage(cdp, `document.getAnimations ? document.getAnimations().length : null`);

  const report = {
    conditions: { ...envInfo(), chrome: version.Browser, viewport: "1440x900 then 390x844 throttled" },
    runs,
    mobileSlow,
    fps,
    stability: { heapStart, heapEnd, heapDelta: heapStart == null ? null : heapEnd - heapStart, activeAnimations: anims, note: "Una medición no demuestra ausencia de fugas." },
    INP_FIELD: "NOT MEASURED (synthetic local only)",
    PERFORMANCE_VALIDATION_STATUS: "MEASURED",
  };
  fs.writeFileSync(path.join(outDir, "performance-initial.json"), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(outDir, "motion-fps.json"), JSON.stringify({ fps, method: "rAF deltas during scene clicks", device: "headless Chrome desktop" }, null, 2));
  fs.writeFileSync(path.join(outDir, "stability-results.json"), JSON.stringify(report.stability, null, 2));
  console.log(`PERFORMANCE_CHZ07 fps=${fps.fps?.toFixed?.(1)} lcp0=${runs[0].lcp}`);
  cdp.close();
} catch (err) {
  fs.writeFileSync(path.join(outDir, "performance-initial.json"), JSON.stringify({ status: "FAIL", error: String(err.stack || err) }, null, 2));
  console.error(err);
  process.exit(1);
} finally {
  chromeProc?.kill();
  server.kill();
}
