/**
 * ============================================================================
 * INICIALIZADOR PRINCIPAL DEL ESCRITORIO Y2K
 * ============================================================================
 */
document.addEventListener("DOMContentLoaded", async () => {
  // 0. Cargar el contenido editable de data/
  try {
    await window.loadDesktopData();
  } catch (error) {
    console.error("No se pudo cargar data/. Abre el proyecto desde un servidor web.", error);
  }

  document.querySelectorAll(".desktop-text-bubble").forEach((bubble, i) => {
    const text = window.DESKTOP_DATA.messages.burbujas?.[i];
    if (text) bubble.textContent = text;
  });

  // 1. Inicializar módulos principales
  window.WindowManager.init();
  window.GalleryModule.init();
  window.PlayerModule.init();
  window.NotificationSystem.init();
  window.ChatModule.init();
  window.WallpaperModule.init();

  // 2. Reloj en vivo de la barra de menú Mac
  const clockEl = document.getElementById("menubar-clock");
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    clockEl.textContent = `${hh}:${mm}`;
  }
  updateClock();
  setInterval(updateClock, 15000);

  // 3. Acciones de la barra superior y Dock
  document.querySelectorAll("[data-action='open-window']").forEach(el => {
    el.addEventListener("click", () => window.WindowManager.openWindow(el.dataset.target));
  });

  document.querySelectorAll("[data-action='trigger-notif']").forEach(el => {
    el.addEventListener("click", () => window.NotificationSystem.spawnNextDemo());
  });

  document.querySelectorAll("[data-action='reset-layout']").forEach(el => {
    el.addEventListener("click", () => window.WindowManager.resetLayout());
  });

  document.getElementById("dock-spawn-notif")?.addEventListener("click", () => {
    window.NotificationSystem.spawnNextDemo();
  });

  document.getElementById("dock-love-burst")?.addEventListener("click", () => {
    window.NotificationSystem.spawnNotification(window.DESKTOP_DATA.messages.personalizar);
  });

  function highlightPlayer() {
    const player = document.getElementById("music-player");
    if (!player) return;
    player.classList.add("pulse-highlight");
    setTimeout(() => player.classList.remove("pulse-highlight"), 400);
  }

  document.getElementById("dock-music-focus")?.addEventListener("click", highlightPlayer);

  // 4. Iconos especiales del escritorio
  document.getElementById("icon-secret-note")?.addEventListener("click", () => {
    window.NotificationSystem.spawnNotification(window.DESKTOP_DATA.messages.nota);
  });

  document.getElementById("icon-airdrop")?.addEventListener("click", highlightPlayer);
});
