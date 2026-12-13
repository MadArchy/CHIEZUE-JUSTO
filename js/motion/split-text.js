const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Animates an editorial text heading word-by-word using WAAPI while keeping
 * its `textContent` and `aria-label` identical to the original string.
 */
export function animateSplitText(el, { reduced = false, delay = 90, stagger = 38, duration = 420 } = {}) {
  const raw = (el?.textContent || "").trim();
  if (!el || !raw) {
    return { animations: [], restore() {} };
  }

  el.setAttribute("aria-label", raw);
  if (reduced || typeof el.animate !== "function") {
    el.textContent = raw;
    return { animations: [], restore() {} };
  }

  const words = raw.split(/\s+/);
  const fragment = document.createDocumentFragment();
  const inners = [];

  words.forEach((word, index) => {
    if (index > 0) {
      fragment.append(document.createTextNode(" "));
    }
    const outer = document.createElement("span");
    outer.className = "split-word";
    outer.setAttribute("aria-hidden", "true");

    const inner = document.createElement("span");
    inner.className = "split-word-inner";
    inner.textContent = word;

    outer.append(inner);
    fragment.append(outer);
    inners.push(inner);
  });

  el.replaceChildren(fragment);

  let restored = false;
  const animations = inners.map((inner, index) => {
    const anim = inner.animate(
      [
        { opacity: 0, transform: "translate3d(0, 105%, 0)" },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      {
        duration,
        delay: delay + index * stagger,
        easing: EASE,
        fill: "backwards",
      }
    );
    anim.finished.catch(() => {});
    return anim;
  });

  function restore() {
    if (restored) return;
    restored = true;
    animations.forEach((anim) => {
      try {
        anim.cancel();
      } catch {
        /* already finished */
      }
    });
    if (el.isConnected) {
      el.textContent = raw;
    }
  }

  Promise.allSettled(animations.map((anim) => anim.finished)).then(() => {
    if (!restored && el.querySelector(".split-word")) {
      restore();
    }
  });

  return { animations, restore };
}
