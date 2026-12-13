import { createPreferences } from "./preferences.js";
import { createTransitions } from "./transitions.js";
import { createParallax } from "./parallax.js";
import { createGestures } from "./gestures.js";
import { createScrollReveal } from "./scroll-reveal.js";
import { createMagnetic } from "./magnetic.js";

function setStatus(html, status, attached) {
  html.dataset.motionStatus = status;
  html.dataset.motionAttached = attached ? "true" : "false";
  if (status === "ready") html.classList.add("js-motion");
  else html.classList.remove("js-motion");
}

export function initMotionEngine({ root, controller }) {
  const html = root.documentElement || document.documentElement;
  const cleanups = [];
  setStatus(html, "initializing", false);

  if (!root.querySelector("[data-scene]")) {
    setStatus(html, "idle", false);
    return {
      getState() {
        return { status: "idle", motionAttached: false };
      },
      isReducedMotion() {
        return false;
      },
      destroy() {
        setStatus(html, "destroyed", false);
      },
    };
  }

  try {
    const preferences = createPreferences();
    cleanups.push(() => preferences.destroy());
    const transitions = createTransitions();
    cleanups.push(() => transitions.cancel());

    const parallax = createParallax({
      hero: root.querySelector(".hero"),
      layers: {
        background: root.querySelector("[data-layer='background']"),
        depth: root.querySelector("[data-layer='depth']"),
        landscape: root.querySelector("[data-layer='landscape']"),
        lighting: root.querySelector("[data-layer='lighting']"),
        texture: root.querySelector("[data-layer='texture']"),
        ambient: root.querySelector("[data-layer='ambient']"),
        product: root.querySelector("[data-layer='product']"),
      },
      preferences,
    });
    cleanups.push(() => parallax.destroy());

    const gestures = createGestures({
      zone: root.querySelector("[data-layer='product']"),
      onPrev: () => controller.setActiveScene(controller.getState().requestedScene - 1, "prev"),
      onNext: () => controller.setActiveScene(controller.getState().requestedScene + 1, "next"),
      isEnabled: () => true,
    });
    cleanups.push(() => gestures.destroy());

    const reveal = createScrollReveal(root, preferences);
    cleanups.push(() => reveal.destroy());

    const magnetic = createMagnetic({ root, preferences });
    cleanups.push(() => magnetic.destroy());

    const unsub = preferences.subscribe((prefs) => {
      if (prefs.reducedMotion || !prefs.visible) {
        parallax.pause();
        transitions.cancel();
      } else {
        parallax.resume();
      }
    });
    cleanups.push(unsub);

    const nodes = controller.getNodes();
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

    setStatus(html, "ready", true);

    return {
      getState() {
        return {
          status: html.dataset.motionStatus,
          motionAttached: html.dataset.motionAttached === "true",
          modules: {
            parallax: true,
            gestures: true,
            scrollReveal: true,
            magnetic: true,
            preferences: true,
            transitions: true,
          },
          ...controller.getState(),
          preferences: preferences.snapshot(),
        };
      },
      isReducedMotion() {
        return preferences.snapshot().reducedMotion;
      },
      destroy() {
        cleanups.splice(0).reverse().forEach((fn) => {
          try {
            fn();
          } catch {
            /* teardown must not throw */
          }
        });
        controller.attachMotion(null);
        setStatus(html, "destroyed", false);
      },
    };
  } catch (error) {
    cleanups.splice(0).reverse().forEach((fn) => {
      try {
        fn();
      } catch {
        /* ignore teardown errors */
      }
    });
    setStatus(html, "failed", false);
    console.error("CHIEZUE Motion Engine failed to initialize", error);
    throw error;
  }
}
