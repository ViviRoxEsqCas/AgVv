/**
 * ============================================================================
 * REPRODUCTOR MUSICAL PERMANENTE (js/player.js)
 * ============================================================================
 * Reproduce los MP3/OGG locales definidos en data/musica/.
 */
window.PlayerModule = (() => {
  const HEARD_KEY = "agvv.player.v1";

  // Iconos de los controles, con el mismo trazo que los iconos del chat.
  const svgIcon = (body) => "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#70767c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
  );
  const ICONS = {
    play: svgIcon('<path d="M8 5.5v13l10-6.5Z"/>'),
    pause: svgIcon('<path d="M9 6v12M15 6v12"/>'),
    prev: svgIcon('<path d="M18 6v12l-8.5-6ZM6.5 6v12"/>'),
    next: svgIcon('<path d="M6 6v12l8.5-6ZM17.5 6v12"/>'),
    sound: svgIcon('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4ZM16 9a4.5 4.5 0 0 1 0 6"/>'),
    muted: svgIcon('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4ZM16 9.5l5 5M21 9.5l-5 5"/>')
  };

  let currentId = null;
  let useSpecial = false;
  let isMuted = false;
  let linkedPlayback = false; // canción enviada en el chat: suena una sola vez
  let pendingId = null;       // esperando la primera interacción
  let unlocked = false;
  let heardMemory = { ids: [], notified: "" };

  const audio = () => document.getElementById("audio-engine");
  const allTracks = () => window.DESKTOP_DATA.playlist;
  const isSpecial = (id) => window.DESKTOP_DATA.specialIds.includes(id);

  // Fuera de la playlist especial solo suenan las canciones que el chat ya descubrió.
  function queue() {
    if (useSpecial) return allTracks().filter(t => isSpecial(t.id));
    const unlocked = window.ChatModule.unlockedSongs();
    return allTracks().filter(t => !isSpecial(t.id) && unlocked.has(t.id));
  }

  function getCurrentTrack() {
    const index = queue().findIndex(t => t.id === currentId);
    return { track: allTracks().find(t => t.id === currentId), index };
  }

  function setButton(id, icon, label) {
    const button = document.getElementById(id);
    if (!button) return;
    button.querySelector("img").src = icon;
    if (label) {
      button.title = label;
      button.setAttribute("aria-label", label);
    }
  }

  function updateUI() {
    // Durante el desbloqueo silencioso el botón no debe parpadear.
    const isPlaying = !audio().paused && audio().muted === isMuted;
    setButton("btn-play-pause", isPlaying ? ICONS.pause : ICONS.play, isPlaying ? "Pausar" : "Reproducir");
    const available = queue().length;
    document.getElementById("btn-play-pause").disabled = !currentId;
    document.getElementById("btn-prev-track").disabled = available < 2;
    document.getElementById("btn-next-track").disabled = available < 2;
    setButton("player-mute-btn", isMuted ? ICONS.muted : ICONS.sound, isMuted ? "Activar sonido" : "Silenciar");
    document.getElementById("player-mute-btn")?.classList.toggle("is-muted", isMuted);
  }

  function updateProgress() {
    const { currentTime, duration } = audio();
    const pct = duration ? (currentTime / duration) * 100 : 0;
    document.getElementById("player-progress-fill").style.width = `${pct}%`;
  }

  function showTrack(title, artist, cover) {
    document.getElementById("player-title").textContent = title;
    document.getElementById("player-artist").textContent = artist;
    document.getElementById("player-cover").src = cover;
  }

  function showLocked() {
    const text = window.DESKTOP_DATA.messages.cancionBloqueada || {};
    currentId = null;
    audio().pause();
    audio().removeAttribute("src");
    audio().load();
    showTrack(text.titulo || "Canción bloqueada", text.artista || "Descúbrela en el chat",
      allTracks()[0]?.cover || "");
    updateProgress();
    updateUI();
  }

  // Muestra la canción actual si sigue disponible; si no, la primera desbloqueada.
  function refresh() {
    const list = queue();
    if (!list.some(t => t.id === currentId)) {
      if (list.length) load(list[0].id);
      else showLocked();
    }
    updateUI();
  }

  function load(id) {
    const track = allTracks().find(t => t.id === id);
    if (!track) return false;
    pendingId = null;
    audio().muted = isMuted;
    if (id !== currentId) {
      currentId = id;
      audio().src = track.audioSrc;
      showTrack(track.title, track.artist, track.cover);
      updateProgress();
    }
    updateUI();
    return true;
  }

  function play() {
    return audio().play().then(() => {
      unlocked = true;
      window.NotificationSystem.dismiss("enable-audio");
    });
  }

  const safePlay = () => play().catch(error => console.warn("No se pudo reproducir", error));

  function togglePlay() {
    if (!currentId) return;
    linkedPlayback = false;
    if (audio().paused) safePlay();
    else audio().pause();
  }

  function loadTrack(index, autoPlay = false) {
    const list = queue();
    if (!list.length) return;
    linkedPlayback = false;
    load(list[(index + list.length) % list.length].id);
    if (autoPlay) safePlay();
  }

  function step(direction) {
    const wasPlaying = !audio().paused;
    const { index } = getCurrentTrack();
    loadTrack(index + direction, wasPlaying);
  }

  function playById(id) {
    if (!window.ChatModule.unlockedSongs().has(id)) return;
    useSpecial = false;
    linkedPlayback = false;
    if (!load(id)) return;
    audio().currentTime = 0;
    safePlay();
  }

  // Canción vinculada a un mensaje: intenta sonar sola.
  function playLinked(id) {
    useSpecial = false;
    if (!load(id)) return;
    linkedPlayback = true;
    audio().currentTime = 0;
    play().catch(error => {
      if (error.name !== "NotAllowedError") return;
      pendingId = id;
      window.NotificationSystem.spawnAudioPrompt();
    });
  }

  function playSpecial() {
    useSpecial = true;
    if (!queue().length) { useSpecial = false; return; }
    loadTrack(0, true);
  }

  function useUnlockedPlaylist() {
    useSpecial = false;
    refresh();
  }

  // La primera interacción habilita el audio (política de los navegadores).
  function unlock() {
    const player = audio();
    if (pendingId) {
      pendingId = null;
      safePlay();
      return;
    }
    if (unlocked) return;
    unlocked = true;
    window.NotificationSystem.dismiss("enable-audio");
    if (!player.paused) return;
    // Sin canciones desbloqueadas también hay que habilitar el audio (iPhone).
    const borrowed = !currentId;
    if (borrowed) {
      if (!allTracks().length) return;
      player.src = allTracks()[0].audioSrc;
    }
    const source = player.src;
    player.muted = true;
    player.play().then(() => {
      if (player.src === source && player.muted && !isMuted) {
        player.pause();
        player.currentTime = 0;
      }
      if (borrowed && !currentId) {
        player.removeAttribute("src");
        player.load();
      }
      player.muted = isMuted;
      updateUI();
    }).catch(() => { player.muted = isMuted; });
  }

  function loadHeard() {
    try {
      const saved = JSON.parse(localStorage.getItem(HEARD_KEY));
      if (saved?.ids) return saved;
    } catch (_) { /* almacenamiento no disponible */ }
    return heardMemory;
  }

  // Al terminar todas las canciones se muestra el mensaje del concierto.
  function registerHeard(id) {
    const heard = loadHeard();
    if (!heard.ids.includes(id)) heard.ids.push(id);
    const catalog = allTracks().map(t => t.id).sort();
    const signature = catalog.join("|");
    if (catalog.every(trackId => heard.ids.includes(trackId)) && heard.notified !== signature) {
      heard.notified = signature;
      window.NotificationSystem.spawnConcert();
    }
    heardMemory = heard;
    try {
      localStorage.setItem(HEARD_KEY, JSON.stringify(heard));
    } catch (_) { /* solo en memoria */ }
  }

  function handleEnded() {
    registerHeard(currentId);
    const { index } = getCurrentTrack();
    if (!linkedPlayback && index >= 0 && index < queue().length - 1) loadTrack(index + 1, true);
    else updateUI();
  }

  function toggleMute() {
    isMuted = !isMuted;
    audio().muted = isMuted;
    updateUI();
  }

  function init() {
    const player = audio();
    setButton("btn-prev-track", ICONS.prev);
    setButton("btn-next-track", ICONS.next);

    ["play", "pause", "volumechange", "emptied"].forEach(name => player.addEventListener(name, updateUI));
    player.addEventListener("timeupdate", updateProgress);
    player.addEventListener("ended", handleEnded);
    player.addEventListener("error", () => console.warn("Archivo de audio no disponible:", player.src));

    document.getElementById("btn-play-pause")?.addEventListener("click", togglePlay);
    document.getElementById("btn-next-track")?.addEventListener("click", () => step(1));
    document.getElementById("btn-prev-track")?.addEventListener("click", () => step(-1));
    document.getElementById("player-mute-btn")?.addEventListener("click", toggleMute);

    const bar = document.getElementById("player-progress-bar");
    bar?.addEventListener("click", (e) => {
      if (!player.duration) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      player.currentTime = ratio * player.duration;
      updateProgress();
    });

    document.addEventListener("click", unlock);
    document.addEventListener("keydown", unlock);

    refresh();
  }

  return { init, loadTrack, togglePlay, getCurrentTrack, playById, playLinked, playSpecial, useUnlockedPlaylist, refresh };
})();
