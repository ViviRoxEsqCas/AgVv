/**
 * ============================================================================
 * REPRODUCTOR MUSICAL PERMANENTE (js/player.js)
 * ============================================================================
 * Diseñado según Ref. 4 (disco vinilo circular + cápsula blanca).
 * Soporta tanto archivos reales en `audioSrc` como simulación visual de progreso
 * cuando aún no se han cargado los MP3 locales.
 */
window.PlayerModule = (() => {
  let trackIndex = 0;
  let isPlaying = false;
  let isMuted = false;
  let simulatedProgress = 34;
  let simTimer = null;

  const audioEl = () => document.getElementById("audio-engine");

  function getCurrentTrack() {
    const list = window.DESKTOP_DATA?.playlist || [];
    return { track: list[trackIndex], index: trackIndex };
  }

  function updateUI() {
    const { track } = getCurrentTrack();
    if (!track) return;

    const titleEl = document.getElementById("player-title");
    const artistEl = document.getElementById("player-artist");
    const playButton = document.getElementById("btn-play-pause");
    const fillEl = document.getElementById("player-progress-fill");

    if (titleEl) titleEl.textContent = track.title;
    if (artistEl) artistEl.textContent = track.artist;
    if (fillEl) fillEl.style.width = `${simulatedProgress}%`;

    if (playButton) {
      const label = isPlaying ? "Pausar" : "Reproducir";
      playButton.title = label;
      playButton.setAttribute("aria-label", label);
    }
  }

  function startSimulation() {
    stopSimulation();
    simTimer = setInterval(() => {
      if (!isPlaying) return;
      simulatedProgress = simulatedProgress >= 100 ? 0 : simulatedProgress + 1;
      const fillEl = document.getElementById("player-progress-fill");
      if (fillEl) fillEl.style.width = `${simulatedProgress}%`;
    }, 600);
  }

  function stopSimulation() {
    if (simTimer) clearInterval(simTimer);
  }

  function togglePlay() {
    isPlaying = !isPlaying;
    const audio = audioEl();
    const { track } = getCurrentTrack();

    if (audio && track?.audioSrc) {
      if (isPlaying) audio.play().catch(() => {});
      else audio.pause();
    } else {
      if (isPlaying) startSimulation();
      else stopSimulation();
    }
    updateUI();
  }

  function loadTrack(idx, autoPlay = false) {
    const list = window.DESKTOP_DATA?.playlist || [];
    if (!list.length) return;
    trackIndex = (idx + list.length) % list.length;
    simulatedProgress = 12;

    const audio = audioEl();
    const { track } = getCurrentTrack();
    if (audio && track?.audioSrc) {
      audio.src = track.audioSrc;
    }

    if (autoPlay) {
      isPlaying = true;
      if (audio && track?.audioSrc) audio.play().catch(() => {});
      else startSimulation();
    }
    updateUI();
  }

  function toggleMute() {
    isMuted = !isMuted;
    const audio = audioEl();
    if (audio) audio.muted = isMuted;
    const btn = document.getElementById("player-mute-btn");
    if (btn) {
      btn.classList.toggle("is-muted", isMuted);
      btn.title = isMuted ? "Activar sonido" : "Silenciar";
      btn.setAttribute("aria-label", btn.title);
    }
  }

  function init() {
    loadTrack(0, false);

    document.getElementById("btn-play-pause")?.addEventListener("click", togglePlay);
    document.getElementById("btn-next-track")?.addEventListener("click", () => loadTrack(trackIndex + 1, isPlaying));
    document.getElementById("btn-prev-track")?.addEventListener("click", () => loadTrack(trackIndex - 1, isPlaying));
    document.getElementById("player-mute-btn")?.addEventListener("click", toggleMute);

    const bar = document.getElementById("player-progress-bar");
    bar?.addEventListener("click", (e) => {
      const rect = bar.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
      simulatedProgress = pct;
      updateUI();
    });
  }

  return { init, loadTrack, togglePlay, getCurrentTrack };
})();
