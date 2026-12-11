export const CHOREOGRAPHY = {
  jewelOut: { delay: 0, duration: 350 },
  atmosphere: { delay: 100, duration: 700 },
  lighting: { delay: 200, duration: 650 },
  jewelIn: { delay: 300, duration: 650 },
  typeIn: { delay: 500, duration: 450 },
  commerceIn: { delay: 650, duration: 450 },
  settle: 1100,
};

export function wait(ms) {
  return new Promise((resolve) => {
    const id = window.setTimeout(() => {
      wait._ids.delete(id);
      wait._resolvers.delete(id);
      resolve();
    }, ms);
    wait._ids.add(id);
    wait._resolvers.set(id, resolve);
  });
}

wait._ids = new Set();
wait._resolvers = new Map();

export function clearWaits() {
  wait._ids.forEach((id) => {
    window.clearTimeout(id);
    wait._resolvers.get(id)?.();
  });
  wait._ids.clear();
  wait._resolvers.clear();
}
