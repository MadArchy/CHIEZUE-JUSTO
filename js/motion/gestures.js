const THRESHOLD = 40;
const RATIO = 1.5;

export function createGestures({ zone, onPrev, onNext, isEnabled }) {
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let tracking = false;

  function ignoreTarget(target) {
    return Boolean(target.closest("a, button, input, textarea, select, [data-layer='controls']"));
  }

  function onDown(event) {
    if (!isEnabled()) return;
    if (event.pointerType === "mouse") return;
    if (ignoreTarget(event.target)) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    tracking = true;
    try {
      zone.setPointerCapture(event.pointerId);
    } catch {
      /* capture is optional */
    }
  }

  function onMove(event) {
    if (!tracking || event.pointerId !== pointerId) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      tracking = false;
    }
  }

  function finish(event) {
    if (!tracking || event.pointerId !== pointerId) {
      tracking = false;
      return;
    }
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    tracking = false;
    pointerId = null;
    if (Math.abs(dx) < THRESHOLD) return;
    if (Math.abs(dx) <= Math.abs(dy) * RATIO) return;
    if (dx < 0) onNext();
    else onPrev();
  }

  function cancel() {
    tracking = false;
    pointerId = null;
  }

  zone?.addEventListener("pointerdown", onDown);
  zone?.addEventListener("pointermove", onMove);
  zone?.addEventListener("pointerup", finish);
  zone?.addEventListener("pointercancel", cancel);

  return {
    destroy() {
      zone?.removeEventListener("pointerdown", onDown);
      zone?.removeEventListener("pointermove", onMove);
      zone?.removeEventListener("pointerup", finish);
      zone?.removeEventListener("pointercancel", cancel);
    },
  };
}
