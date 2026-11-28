/**
 * ============================================================================
 * NOTIFICACIONES EMERGENTES (WINDOWS LIVE MESSENGER REF. 5 & MAC REMINDER REF. 3)
 * ============================================================================
 */
window.NotificationSystem = (() => {
  let pointer = 0;

  function spawnNotification(config) {
    const stack = document.getElementById("notifications-stack");
    if (!stack || !config) return;

    const card = document.createElement("div");

    if (config.style === "mac-reminder") {
      card.className = "toast-mac-reminder";
      card.innerHTML = `
        <div class="mac-rem-content">
          <h4>${config.title || "Reminder"}</h4>
          <p>${config.message}</p>
        </div>
        <button type="button" class="mac-rem-action">Okay</button>
      `;
      card.querySelector(".mac-rem-action").addEventListener("click", () => card.remove());
    } else {
      // Estilo Windows Live Messenger (Ref. 5)
      card.className = "toast-wlm";
      card.innerHTML = `
        <div class="wlm-header">
          <div class="wlm-brand">
            <img class="wlm-brand-slot" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="" />
            <span>${config.title || "Windows Live Messenger"}</span>
          </div>
          <button type="button" class="wlm-close" title="Cerrar">×</button>
        </div>
        <div class="wlm-body">
          <img class="wlm-avatar-frame" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="" />
          <div class="wlm-text">
            <strong>${config.user || "My Love"}</strong>
            <p>${config.message}</p>
          </div>
        </div>
        <div class="wlm-footer">
          <button type="button" class="wlm-options-link">Options</button>
        </div>
      `;
      card.querySelector(".wlm-close").addEventListener("click", () => card.remove());
      card.querySelector(".wlm-options-link").addEventListener("click", () => {
        window.WindowManager?.openWindow("win-chat");
        card.remove();
      });
    }

    stack.appendChild(card);

    // Autocierre suave tras 7.5 segundos
    setTimeout(() => {
      if (card.parentNode) {
        card.style.opacity = "0";
        card.style.transform = "translateY(8px)";
        card.style.transition = "all 0.25s ease";
        setTimeout(() => card.remove(), 260);
      }
    }, 7500);
  }

  function spawnNextDemo() {
    const templates = window.DESKTOP_DATA?.notifications || [];
    if (!templates.length) return;
    const item = templates[pointer % templates.length];
    pointer += 1;
    spawnNotification(item);
  }

  function init() {
    // Mostrar una bienvenida estilo Ref. 5 poco después de cargar el escritorio
    setTimeout(() => spawnNextDemo(), 900);
  }

  return { init, spawnNotification, spawnNextDemo };
})();
