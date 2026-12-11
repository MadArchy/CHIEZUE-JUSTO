import { hydrateScenesFromProducts } from "../catalog/hydrate-scene.js";

const formatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

function padScene(index) {
  return String(index + 1).padStart(2, "0");
}

export function createSceneController(root) {
  const hero = root.querySelector("[data-scene]");
  if (!hero) {
    return {
      async init() {},
      destroy() {},
      attachMotion() {},
      setActiveScene() {},
      getState() { return null; },
      getNodes() { return {}; },
    };
  }

  const nodes = {
    hero,
    product: root.querySelector("[data-scene-product]"),
    sourceAvif: root.querySelector("[data-scene-source-avif]"),
    sourceWebp: root.querySelector("[data-scene-source-webp]"),
    name: root.querySelector("[data-scene-name]"),
    concept: root.querySelector("[data-scene-concept]"),
    material: root.querySelector("[data-scene-material]"),
    description: root.querySelector("[data-scene-description]"),
    narrative: root.querySelector("[data-scene-narrative]"),
    launch: root.querySelector("[data-scene-price-launch]"),
    regular: root.querySelector("[data-scene-price-regular]"),
    progress: root.querySelector("[data-scene-progress]"),
    live: root.querySelector("[data-scene-live]"),
    stage: root.querySelector("[data-layer='product']"),
    frame: root.querySelector(".jewel-frame"),
    copy: root.querySelector("[data-layer='commerce']"),
    prev: root.querySelector("[data-scene-prev]"),
    next: root.querySelector("[data-scene-next]"),
    dots: [...root.querySelectorAll("[data-scene-index]")],
    controls: root.querySelector("[data-layer='controls']"),
    productLink: root.querySelector("[data-scene-product-link]"),
  };

  const state = {
    confirmedScene: 0,
    requestedScene: 0,
    previousScene: null,
    direction: "jump",
    isTransitioning: false,
    transitionId: 0,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    visible: document.visibilityState !== "hidden",
    scenes: [],
    ready: false,
  };

  let motion = null;
  let bindController = null;
  let started = false;

  function scenes() {
    return state.scenes;
  }

  function isCurrent(id) {
    return id === state.transitionId;
  }

  function applySources(scene) {
    const image = scene.productImage || {};
    if (nodes.sourceAvif) {
      if (image.avif) nodes.sourceAvif.srcset = image.avif;
      else nodes.sourceAvif.removeAttribute("srcset");
    }
    if (nodes.sourceWebp) {
      if (image.webp) nodes.sourceWebp.srcset = image.webp;
      else nodes.sourceWebp.removeAttribute("srcset");
    }
    if (nodes.product) {
      nodes.product.src = image.src || nodes.product.src;
      nodes.product.width = image.width || 400;
      nodes.product.height = image.height || 400;
      nodes.product.alt = image.alt || scene.name;
      nodes.product.loading = scene.index === 0 ? "eager" : "lazy";
      const isPlaceholder = image.status === "placeholder";
      if (isPlaceholder) nodes.product.setAttribute("data-placeholder", "true");
      else nodes.product.removeAttribute("data-placeholder");
    }
  }

  function applyCopy(scene) {
    if (nodes.concept) nodes.concept.textContent = `Escena ${padScene(scene.index)} · ${scene.concept}`;
    if (nodes.name) nodes.name.textContent = scene.name;
    if (nodes.material) nodes.material.textContent = scene.material;
    if (nodes.description) nodes.description.textContent = scene.description;
    if (nodes.narrative) nodes.narrative.textContent = scene.narrative;
    if (nodes.launch) {
      nodes.launch.setAttribute("data-price-cop", String(scene.launchPriceCOP));
      nodes.launch.textContent = formatter.format(scene.launchPriceCOP);
    }
    if (nodes.regular) {
      nodes.regular.setAttribute("data-price-cop", String(scene.regularPriceCOP));
      nodes.regular.textContent = formatter.format(scene.regularPriceCOP);
    }
    if (nodes.progress) nodes.progress.textContent = `${padScene(scene.index)} / 04`;
    if (nodes.live) {
      nodes.live.textContent = `Escena ${scene.index + 1} de 4: ${scene.concept}. ${scene.name}.`;
    }
    if (nodes.productLink && scene.productHref) {
      nodes.productLink.setAttribute("href", scene.productHref);
      nodes.productLink.removeAttribute("aria-disabled");
      nodes.productLink.removeAttribute("data-pending-page");
    }
  }

  function applyTheme(scene) {
    nodes.hero.dataset.scene = scene.theme;
    nodes.hero.dataset.sceneId = scene.id;
    nodes.hero.style.removeProperty("--scene-glow");
  }

  function applyIndicators(index) {
    nodes.dots.forEach((dot) => {
      const isActive = Number(dot.getAttribute("data-scene-index")) === index;
      if (isActive) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
      dot.removeAttribute("aria-pressed");
    });
  }

  function sync(scene, direction) {
    applyTheme(scene);
    applyCopy(scene);
    applySources(scene);
    applyIndicators(scene.index);
    nodes.hero.dataset.direction = direction;
    state.confirmedScene = scene.index;
  }

  async function setActiveScene(index, direction = "jump") {
    const list = scenes();
    if (!list.length) return;
    const nextIndex = ((index % list.length) + list.length) % list.length;
    if (nextIndex === state.requestedScene && direction !== "init" && !state.isTransitioning) {
      return;
    }

    state.previousScene = state.confirmedScene;
    state.requestedScene = nextIndex;
    state.direction = direction;
    state.transitionId += 1;
    const id = state.transitionId;
    state.isTransitioning = true;
    const scene = list[nextIndex];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    state.reducedMotion = reduced;

    const payload = {
      id,
      direction,
      reduced,
      scene,
      isCurrent,
      sync: () => {
        if (!isCurrent(id)) return;
        sync(scene, direction);
      },
    };

    if (motion?.play) {
      motion.cancel?.();
      await motion.play(payload);
    } else {
      payload.sync();
    }

    if (isCurrent(id)) state.isTransitioning = false;
  }

  function onControlKey(event) {
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || event.target?.isContentEditable) return;
    if (!nodes.controls?.contains(event.target)) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setActiveScene(state.requestedScene + 1, "next");
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActiveScene(state.requestedScene - 1, "prev");
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveScene(0, "jump");
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveScene(scenes().length - 1, "jump");
    }
  }

  function bind() {
    bindController?.abort();
    bindController = new AbortController();
    const { signal } = bindController;
    const many = scenes().length > 1;

    [nodes.prev, nodes.next, ...nodes.dots].forEach((el) => {
      if (!el) return;
      if (many) {
        el.removeAttribute("disabled");
        el.removeAttribute("aria-disabled");
      } else {
        el.setAttribute("disabled", "");
        el.setAttribute("aria-disabled", "true");
      }
    });

    if (!many) return;

    nodes.prev?.addEventListener("click", () => setActiveScene(state.requestedScene - 1, "prev"), { signal });
    nodes.next?.addEventListener("click", () => setActiveScene(state.requestedScene + 1, "next"), { signal });
    nodes.dots.forEach((dot) => {
      const index = Number(dot.getAttribute("data-scene-index"));
      if (index >= scenes().length) {
        dot.setAttribute("disabled", "");
        return;
      }
      dot.addEventListener("click", () => setActiveScene(index, "jump"), { signal });
    });
    nodes.controls?.addEventListener("keydown", onControlKey, { signal });
    nodes.product?.addEventListener(
      "error",
      () => {
        nodes.product.setAttribute("data-placeholder", "true");
        nodes.product.alt = `${nodes.product.alt || "Pieza"} — activo no disponible. NO PUBLICABLE.`;
      },
      { signal }
    );
    document.addEventListener(
      "visibilitychange",
      () => {
        state.visible = document.visibilityState !== "hidden";
      },
      { signal }
    );
  }

  async function loadManifest() {
    try {
      const response = await fetch("data/scenes.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("scenes.json missing");
      const manifest = await response.json();
      const raw = Array.isArray(manifest.scenes) ? manifest.scenes : [];
      state.scenes = await hydrateScenesFromProducts(raw);
    } catch {
      state.scenes = [
        {
          id: "origen",
          index: 0,
          theme: "frailejon",
          productId: "anillo-flor-de-frailejon",
          productHref: "productos/anillo-flor-de-frailejon.html",
          name: nodes.name?.textContent?.trim() || "Anillo flor de frailejón",
          concept: "Origen",
          description: nodes.description?.textContent?.trim() || "",
          narrative: nodes.narrative?.textContent?.trim() || "",
          material: nodes.material?.textContent?.trim() || "",
          launchPriceCOP: Number(nodes.launch?.getAttribute("data-price-cop")) || 417568,
          regularPriceCOP: Number(nodes.regular?.getAttribute("data-price-cop")) || 469177,
          themeColor: "#80647D",
          productImage: {
            status: "placeholder",
            src: nodes.product?.getAttribute("src"),
            width: 400,
            height: 400,
            alt: nodes.product?.getAttribute("alt"),
          },
          assetStatus: "placeholder",
        },
      ];
    }
  }

  async function init() {
    if (started) return;
    started = true;
    await loadManifest();
    bind();
    const scene = scenes()[0];
    if (scene) {
      state.confirmedScene = 0;
      state.requestedScene = 0;
      sync(scene, "init");
      state.isTransitioning = false;
    }
    state.ready = true;
  }

  function destroy() {
    motion?.cancel?.();
    motion = null;
    bindController?.abort();
    bindController = null;
    started = false;
  }

  return {
    init,
    destroy,
    attachMotion(api) {
      motion = api && typeof api.play === "function" ? api : null;
    },
    setActiveScene,
    getNodes: () => nodes,
    getState() {
      return {
        ...state,
        activeScene: state.confirmedScene,
        scene: scenes()[state.confirmedScene],
        motionAttached: Boolean(motion?.play),
      };
    },
  };
}
