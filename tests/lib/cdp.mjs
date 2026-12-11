import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function waitForDebugger(port) {
  for (let i = 0; i < 50; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return res.json();
    } catch { /* retry */ }
    await wait(200);
  }
  throw new Error("Chrome debugger did not start");
}

export function createCdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let nextId = 1;
  const pending = new Map();
  const events = [];
  const handlers = new Map();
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
      const fn = handlers.get(message.method);
      if (fn) {
        Promise.resolve(fn(message.params)).catch(() => {});
      }
    }
  });
  return {
    events,
    on(method, fn) {
      handlers.set(method, fn);
    },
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

export async function evalPage(cdp, expression, awaitPromise = true) {
  const result = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise });
  if (result.exceptionDetails) {
    const detail = result.exceptionDetails.exception?.description || result.exceptionDetails.text || "eval error";
    throw new Error(detail);
  }
  return result.result.value;
}

export async function launchChrome({ chromePath, port }) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-qa7-"));
  const chrome = spawn(chromePath, [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--disable-extensions",
    "--headless=new",
    "--disable-gpu",
    "about:blank",
  ], { stdio: "ignore" });
  await waitForDebugger(port);
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
  const cdp = createCdp((targets.find((t) => t.type === "page") || targets[0]).webSocketDebuggerUrl);
  await cdp.send("Network.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Page.enable");
  await cdp.send("Log.enable");
  return { chrome, cdp, profile };
}
