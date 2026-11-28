/**
 * ============================================================================
 * NOTIFICACIONES EMERGENTES (WINDOWS LIVE MESSENGER REF. 5 & MAC REMINDER REF. 3)
 * ============================================================================
 * Los textos se editan en data/mensajes.json.
 */
window.NotificationSystem = (() => {
  const EMPTY_IMAGE = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
  const MAX_VISIBLE = 2;
  let pointer = 0;

  const stack = () => document.getElementById("notifications-stack");
  const texts = () => window.DESKTOP_DATA.messages || {};

  function dismiss(id) {
    stack()?.querySelector(`[data-id="${id}"]`)?.remove();
  }

  function dismissGroup(group) {
    stack()?.querySelectorAll(`[data-group="${group}"]`).forEach(card => card.remove());
  }

  function spawnNotification(config) {
    const container = stack();
    if (!container || !config) return;
    if (config.id && container.querySelector(`[data-id="${config.id}"]`)) return;

    const card = document.createElement("div");

    if (config.style === "mac-reminder") {
      card.className = "toast-mac-reminder";
      card.innerHTML = `
        <div class="mac-rem-content">
          <h4></h4>
          <p></p>
        </div>
        <button type="button" class="mac-rem-action"></button>
      `;
      card.querySelector("h4").textContent = config.title || "Recordatorio";
      card.querySelector("p").textContent = config.message || "";
      const button = card.querySelector(".mac-rem-action");
      button.textContent = config.boton || "Vale";
      button.addEventListener("click", () => {
        card.remove();
        config.onAction?.();
      });
    } else {
      // Estilo Windows Live Messenger (Ref. 5)
      card.className = "toast-wlm";
      card.innerHTML = `
        <div class="wlm-header">
          <div class="wlm-brand">
            <img class="wlm-brand-slot" src="${EMPTY_IMAGE}" alt="" />
            <span></span>
          </div>
          <button type="button" class="wlm-close" title="Cerrar">×</button>
        </div>
        <div class="wlm-body">
          <img class="wlm-avatar-frame" alt="" />
          <div class="wlm-text">
            <strong></strong>
            <p></p>
          </div>
        </div>
        <div class="wlm-footer">
          <button type="button" class="wlm-options-link"></button>
        </div>
      `;
      card.querySelector(".wlm-brand span").textContent = config.title || "Mensajero";
      card.querySelector(".wlm-avatar-frame").src = config.avatar || window.DESKTOP_DATA.chatAvatars.love;
      card.querySelector(".wlm-text strong").textContent = config.user || "Mi amor";
      card.querySelector(".wlm-text p").textContent = config.message || "";
      const link = card.querySelector(".wlm-options-link");
      link.textContent = config.linkLabel || "Opciones";
      card.querySelector(".wlm-close").addEventListener("click", () => card.remove());
      link.addEventListener("click", () => {
        card.remove();
        if (config.onOpen) config.onOpen();
        else window.WindowManager.openWindow("win-chat");
      });
    }

    if (config.id) card.dataset.id = config.id;
    if (config.group) card.dataset.group = config.group;
    if (config.sticky) card.dataset.sticky = "true";
    container.appendChild(card);

    // Se retiran las más antiguas para no cubrir el escritorio.
    const sameKind = config.group
      ? container.querySelectorAll(`[data-group="${config.group}"]`)
      : container.querySelectorAll(":scope > :not([data-sticky]):not([data-group])");
    for (let i = 0; i < sameKind.length - MAX_VISIBLE; i += 1) sameKind[i].remove();

    // Los avisos del chat permanecen hasta abrirlos o cerrarlos.
    if (config.sticky || config.group === "chat") return;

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
    const templates = texts().ping || [];
    if (!templates.length) return;
    spawnNotification(templates[pointer % templates.length]);
    pointer += 1;
  }

  const spawnWelcome = () => setTimeout(() => spawnNotification(texts().bienvenida), 900);

  function spawnOffHours() {
    spawnNotification({
      ...texts().fueraDeHorario,
      id: "off-hours",
      sticky: true,
      onAction: () => window.PlayerModule.playSpecial()
    });
  }

  function spawnAudioPrompt() {
    spawnNotification({ ...texts().activarAudio, id: "enable-audio", sticky: true });
  }

  function spawnConcert() {
    spawnNotification({ ...texts().concierto, id: "concert", sticky: true });
  }

  function spawnAchievement(track) {
    const base = texts().logro || { style: "mac-reminder", title: "Logro desbloqueado ♡", message: "Nueva canción:" };
    spawnNotification({ ...base, message: `${base.message} ${track.title} — ${track.artist}` });
  }

  function init() {
    // Los navegadores exigen una interacción antes de reproducir audio.
    if (window.ScheduleModule.now().isOpen && !navigator.userActivation?.hasBeenActive) {
      spawnAudioPrompt();
    }
  }

  return {
    init, spawnNotification, spawnNextDemo, spawnWelcome, spawnOffHours,
    spawnAudioPrompt, spawnConcert, spawnAchievement, dismiss, dismissGroup
  };
})();
