import { MAX_LINE_QUANTITY } from "./calculator.js";

export const BAG_STORAGE_KEY = "chiezue:bag:v1";
export const BAG_EVENT = "chiezue:bag";

function emptyState() {
  return { version: 1, items: [] };
}

function normalizeQuantity(value) {
  const qty = Number(value);
  if (!Number.isInteger(qty) || qty < 0 || qty > MAX_LINE_QUANTITY) return null;
  return qty;
}

function sameLine(a, b) {
  return a.productId === b.productId && (a.size || null) === (b.size || null) && (a.variantId || null) === (b.variantId || null);
}

export function createBagStore({ storage, maxQuantity = MAX_LINE_QUANTITY } = {}) {
  let memory = emptyState();
  let persist = storage;
  if (!persist) {
    try {
      if (typeof window === "undefined" || !window.localStorage) throw new Error("no-storage");
      const probe = "__chiezue_probe__";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      persist = window.localStorage;
    } catch {
      persist = {
        getItem() { return JSON.stringify(memory); },
        setItem(_key, value) { memory = JSON.parse(value); },
        removeItem() { memory = emptyState(); },
      };
    }
  }

  const listeners = new Set();

  function notify(reason) {
    const snapshot = getState();
    listeners.forEach((fn) => fn(snapshot, reason));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(BAG_EVENT, { detail: { reason, state: snapshot } }));
    }
  }

  function readRaw() {
    try {
      const raw = persist.getItem(BAG_STORAGE_KEY);
      if (!raw) return emptyState();
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.items)) return emptyState();
      const items = [];
      for (const item of parsed.items) {
        if (!item || typeof item.productId !== "string" || !item.productId || /[<>]/.test(item.productId)) continue;
        if (item.variantId != null) continue;
        if (item.size != null && item.size !== "") continue;
        const quantity = normalizeQuantity(item.quantity);
        if (!quantity) continue;
        const next = { productId: item.productId, quantity, variantId: null, size: null };
        const existing = items.find((row) => sameLine(row, next));
        if (existing) existing.quantity = Math.min(maxQuantity, existing.quantity + next.quantity);
        else items.push(next);
      }
      return { version: 1, items };
    } catch {
      return emptyState();
    }
  }

  function write(state, reason) {
    memory = { version: 1, items: state.items.map((item) => ({ ...item })) };
    try {
      persist.setItem(BAG_STORAGE_KEY, JSON.stringify(memory));
    } catch {
      /* memory fallback already holds state */
    }
    notify(reason);
  }

  function getState() {
    return { version: 1, items: memory.items.map((item) => ({ ...item })) };
  }

  memory = readRaw();

  return {
    getState,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    reload() {
      memory = readRaw();
      notify("reload");
      return getState();
    },
    add(productId, quantity = 1) {
      if (typeof productId !== "string" || !productId || /[<>]/.test(productId)) {
        return { ok: false, reason: "invalid-id" };
      }
      const qty = normalizeQuantity(quantity);
      if (!qty) return { ok: false, reason: "invalid-quantity" };
      const items = getState().items;
      const line = items.find((item) => item.productId === productId && !item.size && !item.variantId);
      if (line) line.quantity = Math.min(maxQuantity, line.quantity + qty);
      else items.push({ productId, quantity: qty, variantId: null, size: null });
      write({ version: 1, items }, "add");
      return { ok: true, state: getState() };
    },
    setQuantity(productId, quantity) {
      if (Number(quantity) === 0) return this.remove(productId);
      const qty = normalizeQuantity(quantity);
      if (qty == null) return getState();
      const items = getState().items;
      const line = items.find((item) => item.productId === productId);
      if (line) line.quantity = qty;
      else items.push({ productId, quantity: qty, variantId: null, size: null });
      write({ version: 1, items }, "set");
      return getState();
    },
    remove(productId) {
      write({ version: 1, items: getState().items.filter((item) => item.productId !== productId) }, "remove");
      return getState();
    },
    clear() {
      write(emptyState(), "clear");
      return getState();
    },
    count() {
      return memory.items.reduce((sum, item) => sum + item.quantity, 0);
    },
  };
}
