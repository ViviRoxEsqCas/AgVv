/**
 * ============================================================================
 * VENTANA DE CHAT RETRO / KAWAII (js/chat.js)
 * ============================================================================
 * Estructura preparada para conectar posteriormente mensajes programados por horario
 * o persistencia mediante `ChatModule.appendMessage(msgObject)`.
 */
window.ChatModule = (() => {
  const emptyImageSrc = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

  function createMessageNode(msg) {
    const row = document.createElement("div");
    const isMe = msg.sender === "me";
    row.className = `chat-row ${isMe ? "is-me" : "is-them"}`;

    const avatarCol = document.createElement("div");
    avatarCol.className = "chat-avatar-col";
    const avatarKey = isMe ? "me" : "love";
    const avatarSrc = window.DESKTOP_DATA?.chatAvatars?.[avatarKey] || emptyImageSrc;
    const avatarAlt = isMe ? "Me, quien envía el mensaje" : "Love, la otra persona";
    avatarCol.innerHTML = `
      <img class="chat-avatar-slot" src="${avatarSrc}" alt="${avatarAlt}" />
      <span class="chat-timestamp">${msg.time || "21:44"}</span>
    `;

    row.appendChild(avatarCol);

    if (msg.type === "song") {
      const card = document.createElement("div");
      card.className = "shared-song-card";
      card.title = "Clic para cargar en el reproductor";
      card.innerHTML = `
        <img class="shared-song-cover" src="${emptyImageSrc}" alt="" />
        <div class="shared-song-info">
          <span class="shared-song-badge">Shared Track</span>
          <span class="shared-song-title">${msg.songTitle}</span>
          <span class="shared-song-artist">${msg.songArtist}</span>
        </div>
      `;
      card.addEventListener("click", () => {
        if (window.PlayerModule && typeof msg.trackIndex === "number") {
          window.PlayerModule.loadTrack(msg.trackIndex, true);
        }
      });
      row.appendChild(card);
    } else {
      const bubble = document.createElement("div");
      bubble.className = "chat-bubble";
      bubble.textContent = msg.text;
      row.appendChild(bubble);
    }

    return row;
  }

  function appendMessage(msg) {
    const container = document.getElementById("chat-messages");
    if (!container) return;
    const node = createMessageNode(msg);
    container.appendChild(node);
    container.scrollTop = container.scrollHeight;
  }

  function init() {
    const container = document.getElementById("chat-messages");
    if (!container) return;
    container.innerHTML = `<div class="chat-date-pill">21:41</div>`;

    const initial = window.DESKTOP_DATA?.chatMessages || [];
    initial.forEach(msg => appendMessage(msg));

    // Interacción visual de demostración para probar burbujas
    const form = document.getElementById("chat-demo-form");
    const input = document.getElementById("chat-demo-input");
    if (form && input) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = input.value.trim();
        if (!val) return;
        const now = new Date();
        const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        appendMessage({
          sender: "me",
          time: hhmm,
          type: "text",
          text: val
        });
        input.value = "";
      });
    }

    // Botón para compartir la canción actualmente activa en el reproductor
    const shareSongBtn = document.getElementById("btn-share-current-song");
    if (shareSongBtn) {
      shareSongBtn.addEventListener("click", () => {
        const trackInfo = window.PlayerModule?.getCurrentTrack();
        if (!trackInfo) return;
        appendMessage({
          sender: "me",
          time: "now",
          type: "song",
          songTitle: trackInfo.track.title,
          songArtist: trackInfo.track.artist,
          trackIndex: trackInfo.index
        });
      });
    }
  }

  return { init, appendMessage };
})();
