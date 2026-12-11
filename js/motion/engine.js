import { createPreferences } from "./preferences.js";
import { createTransitions } from "./transitions.js";
import { createParallax } from "./parallax.js";
import { createGestures } from "./gestures.js";
import { createScrollReveal } from "./scroll-reveal.js";

export function initMotionEngine({ root, controller }) {
  const hero = root.querySelector(".hero");
  const preferences = createPreferences();
  const transitions = createTransitions();
  const nodes = controller.getNodes();

  const parallax = createParallax({
    hero,
    layers: {
      background: root.querySelector("[data-layer='background']"),
      depth: root.querySelector("[data-layer='depth']"),
      landscape: root.querySelector("[data-layer='landscape']"),
      lighting: root.querySelector("[data-layer='light'], [data-layer='lighting']"),
      texture: root.querySelector("[data-layer='texture']"),
      ambient: root.querySelector("[data-layer='ambient']"),
      product: root.querySelector("[data-layer='product']"),
    },
    preferences,
  });

  const gestures = createGestures({
    zone: root.querySelector("[data-layer='product']"),
    onPrev: () => controller.setActiveScene(controller.getState().requestedScene - 1, "prev"),
    onNext: () => controller.setActiveScene(controller.getState().requestedScene + 1, "next"),
    isEnabled: () => !preferences.snapshot().reducedMotion,
  });

  const reveal = createScrollReveal(root, preferences);

  const unsub = preferences.subscribe((prefs) => {
    if (prefs.reducedMotion || !prefs.visible) {
      parallax.pause();
      transitions.cancel();
    } else {
      parallax.resume();
    }
  });

  controller.attachMotion({
    async play(payload) {
      await transitions.transition({
        ...payload,
        nodes: {
          ...nodes,
          background: root.querySelector("[data-layer='background']"),
          depth: root.querySelector("[data-layer='depth']"),
          landscape: root.querySelector("[data-layer='landscape']"),
          light: root.querySelector("[data-layer='lighting']"),
          texture: root.querySelector("[data-layer='texture']"),
          ambient: root.querySelector("[data-layer='ambient']"),
        },
      });
    },
    cancel: () => transitions.cancel(),
  });

  return {
    getState() {
      return {
        ...controller.getState(),
        preferences: preferences.snapshot(),
      };
    },
    isReducedMotion() {
      return preferences.snapshot().reducedMotion;
    },
    destroy() {
      unsub();
      transitions.cancel();
      parallax.destroy();
      gestures.destroy();
      reveal.destroy();
      preferences.destroy();
      controller.destroy();
    },
  };
}
