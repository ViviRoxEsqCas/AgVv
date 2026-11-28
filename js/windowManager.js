/**
 * ============================================================================
 * GESTOR DE VENTANAS FLOTANTES (ARRASTRE, Z-INDEX, MINIMIZAR Y CERRAR)
 * ============================================================================
 */
window.WindowManager = (() => {
  let highestZ = 30;
  const initialPositions = new Map();
  const restorePositions = new Map();
  const guards = new Map(); // condiciones para poder abrir una ventana

  const canOpen = (id) => !guards.has(id) || guards.get(id)();
  const announceShown = (winEl) => winEl.dispatchEvent(new CustomEvent("window:shown"));

  function focusWindow(winEl) {
    if (!winEl) return;
    document.querySelectorAll(".mac-window").forEach(w => w.classList.remove("is-focused"));
    highestZ += 1;
    winEl.style.zIndex = highestZ;
    winEl.classList.add("is-focused");
  }

  function openWindow(id) {
    const winEl = document.getElementById(id);
    if (!winEl || !canOpen(id)) return;
    const wasHidden = winEl.classList.contains("is-closed") || winEl.classList.contains("is-minimized");
    winEl.classList.remove("is-closed", "is-minimized");
    focusWindow(winEl);
    if (wasHidden) announceShown(winEl);
  }

  function closeWindow(id) {
    const winEl = document.getElementById(id);
    if (!winEl) return;
    winEl.classList.add("is-closed");
  }

  function toggleMinimize(id) {
    const winEl = document.getElementById(id);
    if (!winEl) return;
    winEl.classList.toggle("is-minimized");
    focusWindow(winEl);
    if (!winEl.classList.contains("is-minimized")) announceShown(winEl);
  }

  function toggleMaximize(id) {
    const winEl = document.getElementById(id);
    if (!winEl) return;

    if (winEl.classList.contains("is-maximized")) {
      const previous = restorePositions.get(id);
      if (previous) {
        Object.assign(winEl.style, previous);
        restorePositions.delete(id);
      }
      winEl.classList.remove("is-maximized");
    } else {
      restorePositions.set(id, {
        top: winEl.style.top,
        left: winEl.style.left,
        width: winEl.style.width,
        height: winEl.style.height
      });
      winEl.style.top = "34px";
      winEl.style.left = "12px";
      winEl.style.width = "calc(100% - 24px)";
      winEl.style.height = "calc(100% - 110px)";
      winEl.classList.add("is-maximized");
    }

    const zoomButton = winEl.querySelector("[data-zoom]");
    if (zoomButton) {
      const isMaximized = winEl.classList.contains("is-maximized");
      zoomButton.title = isMaximized ? "Restaurar ventana" : "Ampliar ventana";
      zoomButton.setAttribute("aria-label", zoomButton.title);
    }
    focusWindow(winEl);
  }

  function resetLayout() {
    initialPositions.forEach((pos, id) => {
      const winEl = document.getElementById(id);
      if (winEl) {
        Object.assign(winEl.style, pos);
        if (canOpen(id)) winEl.classList.remove("is-closed", "is-minimized");
        winEl.classList.remove("is-maximized");
        restorePositions.delete(id);
      }
    });
    document.querySelectorAll("[data-zoom]").forEach(button => {
      button.title = "Ampliar ventana";
      button.setAttribute("aria-label", button.title);
    });
  }

  function makeDraggable(winEl) {
    const handle = winEl.querySelector("[data-drag-handle]");
    if (!handle) return;

    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    handle.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      isDragging = true;
      focusWindow(winEl);
      startX = e.clientX;
      startY = e.clientY;
      origLeft = winEl.offsetLeft;
      origTop = winEl.offsetTop;
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      const maxLeft = window.innerWidth - 120;
      const maxTop = window.innerHeight - 60;
      const nextLeft = Math.max(8, Math.min(maxLeft, origLeft + dx));
      const nextTop = Math.max(30, Math.min(maxTop, origTop + dy));

      winEl.style.left = `${nextLeft}px`;
      winEl.style.top = `${nextTop}px`;
    });

    handle.addEventListener("pointerup", (e) => {
      if (!isDragging) return;
      isDragging = false;
      handle.releasePointerCapture(e.pointerId);
    });
  }

  function init() {
    document.querySelectorAll(".mac-window").forEach(winEl => {
      initialPositions.set(winEl.id, {
        top: winEl.style.top || "70px",
        left: winEl.style.left || "120px",
        width: winEl.style.width,
        height: winEl.style.height
      });

      winEl.addEventListener("pointerdown", () => focusWindow(winEl));
      makeDraggable(winEl);
    });

    document.querySelectorAll("[data-close]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeWindow(btn.dataset.close);
      });
    });

    document.querySelectorAll("[data-minimize]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleMinimize(btn.dataset.minimize);
      });
    });

    document.querySelectorAll("[data-zoom]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleMaximize(btn.dataset.zoom);
      });
    });

    document.querySelectorAll("[data-open]").forEach(trigger => {
      trigger.addEventListener("click", () => openWindow(trigger.dataset.open));
    });
  }

  const setGuard = (id, guard) => guards.set(id, guard);

  return { init, setGuard, openWindow, closeWindow, focusWindow, resetLayout };
})();
