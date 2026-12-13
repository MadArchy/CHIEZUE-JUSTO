const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const DIGIT_HEIGHT_EM = 1.15;

function extractDigits(text) {
  return String(text || "").replace(/\D/g, "");
}

function buildDigitStrip() {
  const strip = document.createElement("span");
  strip.className = "odo-strip";
  for (let digit = 0; digit <= 9; digit += 1) {
    const cell = document.createElement("span");
    cell.className = "odo-num";
    cell.textContent = String(digit);
    strip.append(cell);
  }
  return strip;
}

/**
 * Animates a formatted COP price string with a vertical digit roller (odometer)
 * using WAAPI, settling back to clean text when complete or cancelled.
 */
export function animateOdometer(el, { fromText = "", toText = "", reduced = false, delay = 140, duration = 500 } = {}) {
  const target = (toText || el?.textContent || "").trim();
  if (!el || !target) {
    return { animations: [], restore() {} };
  }

  el.setAttribute("aria-label", target);
  if (reduced || !fromText || fromText === target || typeof el.animate !== "function") {
    el.textContent = target;
    return { animations: [], restore() {} };
  }

  const prevDigits = extractDigits(fromText);
  const nextDigits = extractDigits(target);
  if (!nextDigits) {
    el.textContent = target;
    return { animations: [], restore() {} };
  }

  const wrap = document.createElement("span");
  wrap.className = "odo-wrap";
  wrap.setAttribute("aria-hidden", "true");

  const strips = [];
  let digitCursor = 0;

  for (const ch of target) {
    if (ch >= "0" && ch <= "9") {
      const targetDigit = Number(ch);
      const posFromRight = nextDigits.length - 1 - digitCursor;
      const prevIdx = prevDigits.length - 1 - posFromRight;
      const startDigit = prevIdx >= 0 ? Number(prevDigits[prevIdx]) : (targetDigit + 7) % 10;

      const digitBox = document.createElement("span");
      digitBox.className = "odo-digit";
      const strip = buildDigitStrip();
      digitBox.append(strip);
      wrap.append(digitBox);
      strips.push({ strip, startDigit, targetDigit, posFromRight });
      digitCursor += 1;
    } else {
      const staticChar = document.createElement("span");
      staticChar.className = "odo-static";
      staticChar.textContent = ch === " " ? "\u00A0" : ch;
      wrap.append(staticChar);
    }
  }

  el.replaceChildren(wrap);

  let restored = false;
  const animations = strips.map(({ strip, startDigit, targetDigit, posFromRight }) => {
    const startY = -startDigit * DIGIT_HEIGHT_EM;
    const endY = -targetDigit * DIGIT_HEIGHT_EM;
    const anim = strip.animate(
      [
        { transform: `translate3d(0, ${startY}em, 0)` },
        { transform: `translate3d(0, ${endY}em, 0)` },
      ],
      {
        duration,
        delay: delay + posFromRight * 22,
        easing: EASE,
        fill: "forwards",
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
      el.textContent = target;
    }
  }

  Promise.allSettled(animations.map((anim) => anim.finished)).then(() => {
    if (!restored && el.querySelector(".odo-wrap")) {
      restore();
    }
  });

  return { animations, restore };
}
