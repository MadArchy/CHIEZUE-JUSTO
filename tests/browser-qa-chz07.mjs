import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { launchChrome, evalPage, wait } from "./lib/cdp.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "evidence", "chz-07");
fs.mkdirSync(path.join(outDir, "visual"), { recursive: true });
const portHttp = Number(process.env.PORT || 4177);
const baseURL = `http://127.0.0.1:${portHttp}`;
const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const chromePort = Number(process.env.CHROME_DEBUG_PORT || 9252);
const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;

const server = spawn(process.execPath, [path.join(root, "tests/dev-server.mjs")], {
  env: { ...process.env, PORT: String(portHttp), CHIEZUE_SECURITY_HEADERS: "1" },
  stdio: "ignore",
});
await wait(700);

const pages = [
  "index.html",
  "joyeria.html",
  "colecciones.html",
  "bolsa.html",
  "404.html",
  ...products.map((p) => `productos/${p.slug}.html`),
];

let exitCode = 0;
let chromeProc;
try {
  const { chrome, cdp } = await launchChrome({ chromePath, port: chromePort });
  chromeProc = chrome;
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  const http = {};
  for (const file of pages) {
    const res = await fetch(`${baseURL}/${file}`);
    http[file] = res.status;
  }
  const missing = await fetch(`${baseURL}/ruta-inexistente-chz07`);
  http.missing = missing.status;

  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(1200);
  const motion = await evalPage(cdp, `({
    jsMotion: document.documentElement.classList.contains("js-motion"),
    status: document.documentElement.dataset.motionStatus,
    attached: document.documentElement.dataset.motionAttached,
    scenes: document.querySelectorAll("[data-scene]").length,
    waapi: typeof Element.prototype.animate === "function",
    visibility: document.visibilityState,
    productOpacity: getComputedStyle(document.querySelector("[data-layer='product']") || document.body).opacity
  })`);

  async function clickNext() {
    await evalPage(cdp, `document.querySelector("[data-scene-next]")?.click()`);
    await wait(700);
  }

  const sceneAfter = [];
  for (let i = 0; i < 4; i += 1) {
    sceneAfter.push(await evalPage(cdp, `({
      scene: document.querySelector("[data-scene]")?.getAttribute("data-scene"),
      name: document.querySelector("[data-scene-name]")?.textContent?.trim(),
      opacity: getComputedStyle(document.querySelector("[data-layer='product']")).opacity
    })`));
    await clickNext();
  }

  await cdp.send("Page.captureScreenshot", { format: "png" }).then((r) => {
    fs.writeFileSync(path.join(outDir, "visual", "home-desktop.png"), Buffer.from(r.data, "base64"));
  });

  await evalPage(cdp, `document.querySelector("[data-add-scene-to-bag], [data-add-to-bag]")?.click()`);
  await wait(400);
  const drawer = await evalPage(cdp, `({
    open: Boolean(document.querySelector("[data-bag-drawer]")?.open),
    count: document.querySelector("[data-bag-count]")?.textContent || "0"
  })`);

  await cdp.send("Page.navigate", { url: `${baseURL}/productos/anillo-flor-de-frailejon.html` });
  await wait(800);
  await evalPage(cdp, `document.querySelector("[data-add-to-bag]")?.click()`);
  await wait(400);

  await cdp.send("Page.navigate", { url: `${baseURL}/joyeria.html` });
  await wait(700);
  await evalPage(cdp, `(() => { const s=document.querySelector("[data-catalog-search]"); if(!s) return false; s.value="anillo"; s.dispatchEvent(new Event("input",{bubbles:true})); return true; })()`);
  await wait(200);
  const search = await evalPage(cdp, `({
    visible: [...document.querySelectorAll("[data-product-card]")].filter(c=>!c.hidden).length,
    emptyHidden: document.querySelector("[data-catalog-empty]") ? document.querySelector("[data-catalog-empty]").hidden : null
  })`);
  await evalPage(cdp, `(() => { const s=document.querySelector("[data-catalog-search]"); if(!s) return false; s.value="zzzz-sin-resultados"; s.dispatchEvent(new Event("input",{bubbles:true})); return true; })()`);
  await wait(200);
  const emptySearch = await evalPage(cdp, `document.querySelector("[data-catalog-empty]") ? document.querySelector("[data-catalog-empty]").hidden === false : false`);
  await evalPage(cdp, `(() => { const s=document.querySelector("[data-catalog-search]"); const f=document.querySelector("[data-catalog-form]"); if(s) s.value=""; if(f) f.dispatchEvent(new Event("input",{bubbles:true})); return true; })()`);
  await cdp.send("Page.navigate", { url: `${baseURL}/productos/anillo-flor-de-frailejon.html` });
  await wait(800);

  await cdp.send("Page.navigate", { url: `${baseURL}/bolsa.html` });
  await wait(800);
  await evalPage(cdp, `localStorage.setItem("chiezue:bag:v1", JSON.stringify({version:1,items:[
    {productId:"anillo-flor-de-frailejon",quantity:1,variantId:null,size:null},
    {productId:"anillo-luna-llena",quantity:1,variantId:null,size:null}
  ]}))`, false);
  await cdp.send("Page.reload");
  await wait(900);
  const caseA = await evalPage(cdp, `({
    sub: document.querySelector("[data-bag-page-subtotal]")?.textContent || "",
    regular: document.querySelector("[data-bag-page-regular]")?.textContent || "",
    wa: document.querySelector("[data-whatsapp-link]")?.getAttribute("href"),
    disabled: document.querySelector("[data-whatsapp-link]")?.getAttribute("aria-disabled"),
    quote: document.querySelector("[data-quote-preview]")?.textContent || ""
  })`);

  await evalPage(cdp, `localStorage.setItem("chiezue:bag:v1", JSON.stringify({version:1,items:[
    {productId:"anillo-flor-de-frailejon",quantity:2,variantId:null,size:null},
    {productId:"anillo-luna-llena",quantity:1,variantId:null,size:null}
  ]}))`, false);
  await cdp.send("Page.reload");
  await wait(900);
  const caseB = await evalPage(cdp, `document.querySelector("[data-bag-page-subtotal]")?.textContent || ""`);

  await evalPage(cdp, `localStorage.setItem("chiezue:bag:v1", JSON.stringify({version:1,items:[
    {productId:"anillo-luna-llena",quantity:1,variantId:null,size:null}
  ]}))`, false);
  await cdp.send("Page.reload");
  await wait(900);
  const caseC = await evalPage(cdp, `document.querySelector("[data-bag-page-subtotal]")?.textContent || ""`);

  await evalPage(cdp, `localStorage.setItem("chiezue:bag:v1", JSON.stringify({version:1,items:[]}))`, false);
  await cdp.send("Page.reload");
  await wait(800);
  const caseD = await evalPage(cdp, `document.querySelector("[data-bag-page-subtotal]")?.textContent || ""`);

  const allItems = products.map((p) => ({ productId: p.id, quantity: 1, variantId: null, size: null }));
  await evalPage(cdp, `localStorage.setItem("chiezue:bag:v1", ${JSON.stringify(JSON.stringify({ version: 1, items: allItems }))})`, false);
  await cdp.send("Page.reload");
  await wait(1200);
  await evalPage(cdp, `document.querySelector("[data-bag-link]")?.click()`);
  await wait(300);

  const viewports = [[360, 800], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
  const overflow = [];
  for (const [w, h] of viewports) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await wait(180);
    overflow.push(await evalPage(cdp, `(() => {
      const nodes = [...document.querySelectorAll("html, body, .site-header, .header-inner, [data-bag-drawer], [data-bag-page-list], main, .bag-line")];
      const hits = nodes.map(n => ({name: n.className || n.tagName, cw: n.clientWidth, sw: n.scrollWidth, overflow: n.scrollWidth > n.clientWidth + 1})).filter(x => x.overflow);
      return { w: innerWidth, h: innerHeight, doc: {cw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth}, hits, overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
    })()`));
  }
  await cdp.send("Page.captureScreenshot", { format: "png" }).then((r) => {
    fs.writeFileSync(path.join(outDir, "visual", "bag-populated-360.png"), Buffer.from(r.data, "base64"));
  });
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send("Page.captureScreenshot", { format: "png" }).then((r) => {
    fs.writeFileSync(path.join(outDir, "visual", "bag-populated-desktop.png"), Buffer.from(r.data, "base64"));
  });

  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(900);
  const reduced = await evalPage(cdp, `matchMedia("(prefers-reduced-motion: reduce)").matches`);

  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(800);
  await evalPage(cdp, `document.querySelector("[data-nav-toggle]")?.click()`);
  await wait(200);
  const navOpen = await evalPage(cdp, `document.querySelector("[data-nav]")?.classList.contains("is-open")`);
  await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await wait(200);
  const navClosed = await evalPage(cdp, `!document.querySelector("[data-nav]")?.classList.contains("is-open")`);
  await cdp.send("Page.captureScreenshot", { format: "png" }).then((r) => {
    fs.writeFileSync(path.join(outDir, "visual", "home-mobile.png"), Buffer.from(r.data, "base64"));
  });

  const a11y = await evalPage(cdp, `({
    skip: Boolean(document.querySelector(".skip-link")),
    h1: document.querySelectorAll("h1").length,
    searchLabel: Boolean(document.querySelector("label, [data-catalog-search][aria-label], [data-catalog-form]")),
    altLogo: document.querySelector(".brand-logo")?.alt || null
  })`);

  let visibilityCdp = { attempted: true, changed: false, method: "Page.setWebLifecycleState", error: null };
  try {
    await cdp.send("Page.setWebLifecycleState", { state: "frozen" });
    await wait(200);
    const hidden = await evalPage(cdp, `document.visibilityState`);
    visibilityCdp.hiddenState = hidden;
    visibilityCdp.changed = hidden === "hidden";
    await cdp.send("Page.setWebLifecycleState", { state: "active" });
  } catch (err) {
    visibilityCdp.error = String(err.message || err);
  }
  const visibilitySynthetic = await evalPage(cdp, `({
    before: document.visibilityState,
    dispatched: (document.dispatchEvent(new Event("visibilitychange")), true),
    after: document.visibilityState,
    note: "Evento sintético no cambia document.visibilityState"
  })`);

  await cdp.send("Page.navigate", { url: `${baseURL}/bolsa.html` });
  await wait(500);
  await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "*products.json*", requestStage: "Request" }, { urlPattern: "*commerce-config.json*", requestStage: "Request" }] });
  cdp.on("Fetch.requestPaused", async (params) => {
    await cdp.send("Fetch.failRequest", { requestId: params.requestId, errorReason: "Failed" });
  });
  await evalPage(cdp, `localStorage.setItem("chiezue:bag:v1", JSON.stringify({version:1,items:[{productId:"anillo-luna-llena",quantity:1,variantId:null,size:null}]}));`);
  await cdp.send("Page.reload");
  await wait(1200);
  const fetchFailBag = await evalPage(cdp, `({
    sub: document.querySelector("[data-bag-page-subtotal]")?.textContent || "",
    quote: document.querySelector("[data-quote-preview]")?.textContent || "",
    wa: document.querySelector("[data-whatsapp-link]")?.getAttribute("href"),
    note: document.querySelector("[data-bag-page-note]")?.textContent || ""
  })`);
  await cdp.send("Fetch.disable");

  await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "*scenes.json*", requestStage: "Request" }] });
  cdp.on("Fetch.requestPaused", async (params) => {
    await cdp.send("Fetch.failRequest", { requestId: params.requestId, errorReason: "Failed" });
  });
  await cdp.send("Page.navigate", { url: `${baseURL}/index.html` });
  await wait(1200);
  const fetchFailScenes = await evalPage(cdp, `({
    motion: document.documentElement.dataset.motionStatus,
    h1: document.querySelector("h1")?.textContent || "",
    nav: Boolean(document.querySelector(".site-header"))
  })`);
  await cdp.send("Fetch.disable");

  const okHttp = pages.every((p) => http[p] === 200) && http.missing === 404;
  const okBag = caseA.sub.includes("807.210") && caseA.regular.includes("906.977") && !caseA.wa
    && String(caseB).includes("1.224.778") && String(caseC).includes("389.642") && /vacía|Sin subtotal/i.test(caseD);
  const okFail = /no está disponible|Sin subtotal/i.test(fetchFailBag.sub) && !fetchFailBag.wa && fetchFailScenes.nav;
  const okOverflow = overflow.every((item) => !item.overflowX);
  const status = okHttp && okBag && okFail && motion.status === "ready" && okOverflow ? "PASS" : "FAIL";
  if (status === "FAIL") exitCode = 1;

  const report = {
    status,
    chromePath,
    http,
    motion,
    sceneAfter,
    drawer,
    search,
    emptySearch,
    caseA,
    caseB,
    caseC,
    caseD,
    overflow,
    reduced,
    navOpen,
    navClosed,
    a11y,
    visibilityCdp,
    visibilitySynthetic,
    fetchFailBag,
    fetchFailScenes,
    PHYSICAL_DEVICE_QA: "PENDING_HUMAN_TESTING",
    inputEmulation: "viewport + keyboard CDP, not a physical device",
  };
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(outDir, "fetch-fail-results.json"), JSON.stringify({ bag: fetchFailBag, scenes: fetchFailScenes, induced: true }, null, 2));
  fs.writeFileSync(path.join(outDir, "responsive-matrix.json"), JSON.stringify(overflow, null, 2));
  fs.writeFileSync(path.join(outDir, "accessibility-notes.json"), JSON.stringify({
    automated: a11y,
    manualRequired: true,
    WCAG_CLAIM: "NOT CLAIMED via automation",
    keyboardEscapeNav: navClosed,
    reducedMotionEmulated: reduced,
  }, null, 2));
  console.log(`BROWSER_QA_CHZ07 ${status}`);
  cdp.close();
} catch (err) {
  exitCode = 1;
  fs.writeFileSync(path.join(outDir, "browser-results.json"), JSON.stringify({ status: "FAIL", error: String(err.stack || err) }, null, 2));
  console.error(err);
} finally {
  chromeProc?.kill();
  server.kill();
}
process.exit(exitCode);
