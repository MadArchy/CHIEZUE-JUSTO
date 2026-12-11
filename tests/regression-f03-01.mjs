import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "evidence", "chz-03-r1");
fs.mkdirSync(outDir, { recursive: true });

function installDomShim() {
  const noop = () => {};
  globalThis.window = globalThis;
  globalThis.window.requestAnimationFrame = (fn) => {
    fn();
    return 1;
  };
  globalThis.window.cancelAnimationFrame = noop;
  globalThis.document = {
    visibilityState: "visible",
    addEventListener: noop,
    removeEventListener: noop,
  };
  globalThis.IntersectionObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  };
}

function mockHero() {
  return {
    addEventListener() {},
    removeEventListener() {},
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 800, height: 600 };
    },
  };
}

const preferences = {
  snapshot() {
    return { finePointer: true, visible: true, reducedMotion: false };
  },
};

async function load(rel) {
  const href = `${pathToFileURL(path.join(root, rel)).href}?t=${Date.now()}`;
  return import(href);
}

installDomShim();

const original = { threw: false, name: null, message: null, stack: null, file: "tests/fixtures/parallax.f03-01-original.js" };
try {
  const mod = await load("tests/fixtures/parallax.f03-01-original.js");
  mod.createParallax({ hero: mockHero(), layers: {}, preferences });
} catch (error) {
  original.threw = true;
  original.name = error.name;
  original.message = error.message;
  original.stack = error.stack;
}

const current = { threw: false, hasDestroy: false, hasPause: false, hasResume: false, message: null };
try {
  const mod = await load("js/motion/parallax.js");
  const api = mod.createParallax({ hero: mockHero(), layers: {}, preferences });
  current.hasDestroy = typeof api.destroy === "function";
  current.hasPause = typeof api.pause === "function";
  current.hasResume = typeof api.resume === "function";
  api.pause();
  api.resume();
  api.destroy();
  api.destroy();
} catch (error) {
  current.threw = true;
  current.message = error.message;
  current.stack = error.stack;
}

const originalReproduced = original.threw && /destroy is not defined/.test(original.message || "");
const currentFixed = !current.threw && current.hasDestroy && current.hasPause && current.hasResume;
const status = originalReproduced && currentFixed ? "PASS" : "FAIL";

const report = {
  finding: "F03-01",
  file: "js/motion/parallax.js",
  originalLine: 92,
  original,
  current,
  originalReproduced,
  currentFixed,
  status,
  conditions: "Node shim: window, document, IntersectionObserver, hero mock. createParallax() invoca init() de inmediato.",
};

fs.writeFileSync(path.join(outDir, "initialization-results.json"), JSON.stringify(report, null, 2));
console.log(`F03-01_REGRESSION ${status}`);
console.log(`original: ${original.message}`);
console.log(`current: threw=${current.threw} destroy=${current.hasDestroy}`);
if (status !== "PASS") process.exit(1);
