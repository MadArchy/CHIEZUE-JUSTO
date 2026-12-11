const formatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const FALLBACK_SCENES = {
  version: 1,
  defaultIndex: 0,
  priceDisclaimer:
    "Precios en COP según inventario documental de Amanecer. La vigencia de la tarifa de lanzamiento está pendiente de confirmación.",
  scenes: [],
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function padScene(index) {
  return String(index + 1).padStart(2, "0");
}

export function createSceneController(root) {
  const hero = root.querySelector("[data-scene]");
  if (!hero) {
    return { destroy() {}, getState() { return null; }, isReducedMotion: prefersReducedMotion };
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
    copy: root.querySelector("[data-layer='commerce']"),
    prev: root.querySelector("[data-scene-prev]"),
    next: root.querySelector("[data-scene-next]"),
    dots: [...root.querySelectorAll("[data-scene-index]")],
    controls: root.querySelector("[data-layer='controls']"),
  };

  const state = {
    activeScene: 0,
    previousScene: null,
    direction: "jump",
    isTransitioning: false,
    scenes: [],
    generation: 0,
    animations: [],
  };

  let manifest = FALLBACK_SCENES;
  let reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function scenes() {
    return state.scenes;
  }

  function current() {
    return scenes()[state.activeScene];
  }

  function cancelAnimations() {
    state.animations.forEach((animation) => {
      try {
        animation.cancel();
      } catch {
        /* already finished */
      }
    });
    state.animations = [];
  }

  function animate(element, keyframes, duration) {
    if (!element) return null;
    const ms = prefersReducedMotion() ? Math.min(150, duration) : duration;
    const animation = element.animate(keyframes, {
      duration: ms,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    });
    state.animations.push(animation);
    return animation;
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
      nodes.product.src = image.src || "";
      nodes.product.width = image.width || 400;
      nodes.product.height = image.height || 400;
      nodes.product.alt = image.alt || scene.name;
      nodes.product.loading = scene.index === 0 ? "eager" : "lazy";
      const isPlaceholder = image.status === "placeholder";
      nodes.product.toggleAttribute("data-placeholder", isPlaceholder);
      if (isPlaceholder) nodes.product.setAttribute("data-placeholder", "true");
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
    if (nodes.progress) {
      nodes.progress.textContent = `${padScene(scene.index)} / 04`;
    }
    if (nodes.live) {
      nodes.live.textContent = `Escena ${scene.index + 1} de 4: ${scene.concept}. ${scene.name}.`;
    }
  }

  function applyTheme(scene) {
    nodes.hero.dataset.scene = scene.theme;
    nodes.hero.dataset.sceneId = scene.id;
    nodes.hero.style.setProperty("--scene-glow", scene.themeColor);
  }

  function applyIndicators(index) {
    nodes.dots.forEach((dot) => {
      const isActive = Number(dot.getAttribute("data-scene-index")) === index;
      dot.toggleAttribute("aria-current", isActive);
      if (isActive) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
      dot.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  function sync(scene, direction) {
    applyTheme(scene);
    applyCopy(scene);
    applySources(scene);
    applyIndicators(scene.index);
    nodes.hero.dataset.direction = direction;
  }

  async function setActiveScene(index, direction = "jump") {
    const list = scenes();
    if (!list.length) return;
    const nextIndex = ((index % list.length) + list.length) % list.length;
    if (nextIndex === state.activeScene && direction !== "init") return;

    state.generation += 1;
    const generation = state.generation;
    cancelAnimations();

    state.previousScene = state.activeScene;
    state.direction = direction;
    state.isTransitioning = true;
    state.activeScene = nextIndex;
    const scene = list[nextIndex];

    const reduced = prefersReducedMotion();
    const out = reduced
      ? [{ opacity: 1 }, { opacity: 1 }]
      : [
          { opacity: 1, transform: "translateY(0) scale(1)" },
          { opacity: 0.35, transform: direction === "prev" ? "translateY(8px) scale(0.98)" : "translateY(-8px) scale(0.98)" },
        ];

    if (!reduced) {
      animate(nodes.stage, out, 360);
      animate(nodes.copy, [{ opacity: 1 }, { opacity: 0.4 }], 280);
    }

    sync(scene, direction);

    const incoming = reduced
      ? [{ opacity: 1 }, { opacity: 1 }]
      : [
          { opacity: 0.35, transform: direction === "prev" ? "translateY(-10px) scale(0.98)" : "translateY(10px) scale(0.98)" },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ];
    animate(nodes.stage, incoming, reduced ? 120 : 520);
    animate(nodes.copy, [{ opacity: 0.45 }, { opacity: 1 }], reduced ? 120 : 340);

    await Promise.all(state.animations.map((animation) => animation.finished.catch(() => {})));
    if (generation !== state.generation) return;
    state.isTransitioning = false;
  }

  function onControlKey(event) {
    if (!nodes.controls?.contains(event.target) && event.target !== nodes.controls) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setActiveScene(state.activeScene + 1, "next");
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActiveScene(state.activeScene - 1, "prev");
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveScene(0, "jump");
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveScene(scenes().length - 1, "jump");
    }
  }

  function onReducedChange() {
    if (prefersReducedMotion()) cancelAnimations();
  }

  function bind() {
    nodes.prev?.removeAttribute("disabled");
    nodes.next?.removeAttribute("disabled");
    nodes.prev?.removeAttribute("aria-disabled");
    nodes.next?.removeAttribute("aria-disabled");
    nodes.dots.forEach((dot) => {
      dot.removeAttribute("disabled");
      dot.removeAttribute("aria-disabled");
    });

    nodes.prev?.addEventListener("click", () => setActiveScene(state.activeScene - 1, "prev"));
    nodes.next?.addEventListener("click", () => setActiveScene(state.activeScene + 1, "next"));
    nodes.dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        setActiveScene(Number(dot.getAttribute("data-scene-index")), "jump");
      });
    });
    nodes.controls?.addEventListener("keydown", onControlKey);
    reducedQuery.addEventListener("change", onReducedChange);
  }

  async function loadManifest() {
    try {
      const response = await fetch("data/scenes.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("scenes.json missing");
      manifest = await response.json();
    } catch {
      manifest = {
        ...FALLBACK_SCENES,
        scenes: [
          {
            id: "origen",
            index: 0,
            theme: "frailejon",
            productId: "anillo-flor-de-frailejon",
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
        ],
      };
    }
    state.scenes = Array.isArray(manifest.scenes) ? manifest.scenes : [];
  }

  async function init() {
    await loadManifest();
    bind();
    const start = Number.isInteger(manifest.defaultIndex) ? manifest.defaultIndex : 0;
    state.activeScene = start;
    const scene = scenes()[start];
    if (scene) {
      sync(scene, "init");
      state.isTransitioning = false;
    }
  }

  function destroy() {
    cancelAnimations();
    nodes.controls?.removeEventListener("keydown", onControlKey);
    reducedQuery.removeEventListener("change", onReducedChange);
  }

  return {
    init,
    destroy,
    setActiveScene,
    getState() {
      return { ...state, scene: current() };
    },
    isReducedMotion: prefersReducedMotion,
  };
}
