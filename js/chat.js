/**
 * ============================================================================
 * VENTANA DE CHAT RETRO / KAWAII (js/chat.js)
 * ============================================================================
 * Reproduce los guiones de data/conversaciones/ según el horario. Cada noche
 * corresponde a una conversación, en el orden de index.json. El progreso se
 * guarda en este navegador (localStorage).
 */
window.ChatModule = (() => {
  const STORAGE_KEY = "agvv.chat.v1";
  const WINDOW_ID = "win-chat";
  let memoryState = null;
  let lastDeliveryAt = Date.now();
  let wasOpen = null;

  const container = () => document.getElementById("chat-messages");

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved?.log && saved?.nights) return saved;
    } catch (_) { /* almacenamiento no disponible */ }
    return memoryState || { log: [], nights: {} };
  }

  function saveState(state) {
    memoryState = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) { /* se conserva solo mientras la página esté abierta */ }
  }

  function isVisible() {
    const win = document.getElementById(WINDOW_ID);
    return Boolean(win) && !win.classList.contains("is-closed") && !win.classList.contains("is-minimized");
  }

  const findTrack = (id) => window.DESKTOP_DATA.playlist.find(track => track.id === id);

  function createElement(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  const displayName = (sender) =>
    window.DESKTOP_DATA.messages.nombres?.[sender] || (sender === "me" ? "Yo" : "Amor");

  // El autor se toma del JSON actual, así el historial guardado refleja las ediciones.
  function senderOf(entry) {
    const [convId, msgId] = entry.key.split("/");
    const msg = window.DESKTOP_DATA.conversations
      .find(conv => conv.id === convId)?.mensajes.find(m => m.id === msgId);
    return msg ? (msg.de === "me" ? "me" : "love") : entry.msg.sender;
  }

  // El chat es solo visual: se omite lo que se haya escrito en versiones anteriores.
  const storyLog = () => loadState().log.filter(entry => !entry.key.startsWith("own/"));

  // Canciones desbloqueadas: las que el chat ya envió.
  const unlockedSongs = () => new Set(
    storyLog().filter(entry => entry.msg.type === "song").map(entry => entry.msg.songId)
  );

  function createMessageNode(entry) {
    const msg = { ...entry.msg, sender: senderOf(entry) };
    const isMe = msg.sender === "me";
    const row = createElement("div", `chat-row ${isMe ? "is-me" : "is-them"}`);
    row.dataset.key = entry.key;

    const avatarCol = createElement("div", "chat-avatar-col");
    const avatar = createElement("img", "chat-avatar-slot");
    avatar.src = window.DESKTOP_DATA.chatAvatars[isMe ? "me" : "love"];
    avatar.alt = displayName(msg.sender);
    avatarCol.append(avatar, createElement("span", "chat-timestamp", msg.time));
    row.appendChild(avatarCol);

    const track = msg.type === "song" ? findTrack(msg.songId) : null;
    if (track) {
      const card = createElement("div", "shared-song-card");
      card.title = "Clic para cargar en el reproductor";
      const cover = createElement("img", "shared-song-cover");
      cover.src = track.cover;
      cover.alt = "";
      const info = createElement("div", "shared-song-info");
      info.append(
        createElement("span", "shared-song-badge", "Canción compartida"),
        createElement("span", "shared-song-title", track.title),
        createElement("span", "shared-song-artist", track.artist)
      );
      card.append(cover, info);
      card.addEventListener("click", () => window.PlayerModule.playById(track.id));
      row.appendChild(card);
    } else {
      row.appendChild(createElement("div", "chat-bubble", msg.text || "♪"));
    }

    return row;
  }

  const nightLabel = (night) => night.split("-").reverse().slice(0, 2).join("/");

  // Añade solo lo que falta en pantalla, así nunca se duplica un mensaje.
  function render() {
    const box = container();
    const shown = new Set([...box.querySelectorAll(".chat-row")].map(row => row.dataset.key));
    const log = storyLog();

    if (!log.length) {
      if (!box.firstChild) box.appendChild(createElement("div", "chat-date-pill", window.DESKTOP_DATA.schedule.inicio));
      return;
    }
    if (!shown.size) box.innerHTML = "";

    let added = false;
    log.forEach(entry => {
      if (shown.has(entry.key)) return;
      const pills = box.querySelectorAll(".chat-date-pill");
      if (pills[pills.length - 1]?.dataset.night !== entry.night) {
        const pill = createElement("div", "chat-date-pill", nightLabel(entry.night));
        pill.dataset.night = entry.night;
        box.appendChild(pill);
      }
      box.appendChild(createMessageNode(entry));
      added = true;
    });
    if (added) scrollToEnd();
  }

  function scrollToEnd() {
    const box = container();
    box.scrollTop = box.scrollHeight;
  }

  function scrollToMessage(key) {
    const box = container();
    const row = [...box.querySelectorAll(".chat-row")].find(el => el.dataset.key === key);
    if (!row) return;
    box.scrollTop += row.getBoundingClientRect().top - box.getBoundingClientRect().top - 10;
  }

  // Devuelve el siguiente mensaje que ya debería haberse mostrado, o null.
  function findDueMessage(state, now) {
    const delivered = new Set(state.log.map(entry => entry.key));

    for (const conv of window.DESKTOP_DATA.conversations) {
      const msg = conv.mensajes.find(m => !delivered.has(`${conv.id}/${m.id}`));
      if (!msg) continue;

      let night = state.nights[conv.id];
      if (!night) {
        // Solo una conversación nueva por noche.
        if (Object.values(state.nights).includes(now.night)) return null;
        night = now.night;
        state.nights[conv.id] = night;
        saveState(state);
      }

      // Las noches anteriores quedan pendientes completas; la actual, según la hora.
      const isDue = night < now.night ||
        (night === now.night && window.ScheduleModule.offsetOf(msg.hora) <= now.offset);
      return isDue ? { conv, msg, night } : null;
    }
    return null;
  }

  // Pausa natural entre mensajes pendientes, proporcional a su longitud.
  const typingDelay = (msg) => Math.min(6500, Math.max(2500, 1800 + (msg.texto || "").length * 45));

  function notify(entry) {
    const track = entry.msg.type === "song" ? findTrack(entry.msg.songId) : null;
    const sender = senderOf(entry);
    window.NotificationSystem.spawnNotification({
      style: "wlm",
      group: "chat",
      title: "Mensajero",
      user: displayName(sender),
      avatar: window.DESKTOP_DATA.chatAvatars[sender],
      message: track ? `♪ ${track.title} — ${track.artist}` : entry.msg.text,
      linkLabel: "Abrir chat",
      onOpen: () => {
        window.WindowManager.openWindow(WINDOW_ID);
        scrollToMessage(entry.key);
      }
    });
  }

  function deliver({ conv, msg, night }) {
    const state = loadState();
    const key = `${conv.id}/${msg.id}`;
    if (state.log.some(entry => entry.key === key)) return;
    const isNewSong = msg.cancion && !unlockedSongs().has(msg.cancion);

    const entry = {
      key,
      night,
      msg: {
        sender: msg.de === "me" ? "me" : "love",
        time: msg.hora,
        type: msg.cancion ? "song" : "text",
        text: msg.texto,
        songId: msg.cancion
      }
    };
    state.nights[conv.id] = night;
    state.log.push(entry);
    saveState(state);
    lastDeliveryAt = Date.now();

    render();
    if (!isVisible()) notify(entry);
    if (!msg.cancion) return;
    const track = findTrack(msg.cancion);
    if (isNewSong && track) window.NotificationSystem.spawnAchievement(track);
    window.PlayerModule.playLinked(msg.cancion);
  }

  function changeAvailability(open) {
    const notifications = window.NotificationSystem;
    if (open) {
      notifications.dismiss("off-hours");
      window.PlayerModule.useUnlockedPlaylist();
      if (wasOpen === null) notifications.spawnWelcome();
    } else {
      window.WindowManager.closeWindow(WINDOW_ID);
      notifications.dismissGroup("chat");
      notifications.spawnOffHours();
    }
    wasOpen = open;
  }

  function tick() {
    const now = window.ScheduleModule.now();
    if (now.isOpen !== wasOpen) changeAvailability(now.isOpen);
    if (!now.isOpen) return;

    const due = findDueMessage(loadState(), now);
    if (due && Date.now() - lastDeliveryAt >= typingDelay(due.msg)) deliver(due);
  }

  function init() {
    const box = container();
    if (!box) return;
    box.innerHTML = "";
    render();

    // Fuera de horario la ventana no puede abrirse.
    window.WindowManager.setGuard(WINDOW_ID, () => {
      const open = window.ScheduleModule.now().isOpen;
      if (!open) window.NotificationSystem.spawnOffHours();
      return open;
    });
    document.getElementById(WINDOW_ID)?.addEventListener("window:shown", () => {
      scrollToEnd();
      window.NotificationSystem.dismissGroup("chat");
    });

    // Si hay otra pestaña abierta, se refleja su progreso.
    window.addEventListener("storage", (e) => {
      if (e.key !== STORAGE_KEY) return;
      render();
      window.PlayerModule.refresh();
    });

    tick();
    setInterval(tick, 1000);
  }

  return { init, unlockedSongs };
})();
