/**
 * ============================================================================
 * ARCHIVO CENTRAL DE CONTENIDO Y RECURSOS LOCALES (js/data.js)
 * ============================================================================
 * Guía rápida para personalizar o conectar lógica en la siguiente etapa:
 * 1. Añade imágenes a `DESKTOP_DATA.photos` cuando quieras llenar la galería.
 * 2. Coloca tus canciones (.mp3/.ogg) en `assets/music/` y actualiza `DESKTOP_DATA.playlist`.
 * 3. Edita los mensajes iniciales en `DESKTOP_DATA.chatMessages`.
 */

window.DESKTOP_DATA = {
  // 1. FOTOGRAFÍAS PARA LA VENTANA DE GALERÍA
  photos: [],

  // 2. PLAYLIST PARA EL REPRODUCTOR PERMANENTE (Ref. 4)
  playlist: [
    {
      id: "track-1",
      title: "Supercut",
      artist: "Lorde",
      audioSrc: "" // Colocar ruta local ej: "assets/music/supercut.mp3"
    },
    {
      id: "track-2",
      title: "Plastic Love (Y2K Edit)",
      artist: "Mariya Takeuchi",
      audioSrc: "" // Colocar ruta local ej: "assets/music/plastic-love.mp3"
    }
  ],

  // 3. Perfiles: love es la otra persona; me es quien envía los mensajes.
  chatAvatars: {
    me: "./assets/avatars/me.png",
    love: "./assets/avatars/love.png"
  },

  // 4. MENSAJES INICIALES DEL CHAT (Ref. 2 y Ref. 6)
  chatMessages: [
    {
      id: "m1",
      sender: "love",
      time: "21:41",
      type: "text",
      text: "和我对话请投币"
    },
    {
      id: "m2",
      sender: "love",
      time: "21:41",
      type: "text",
      text: "我在这里。"
    },
    {
      id: "m3",
      sender: "me",
      time: "21:41",
      type: "text",
      text: "按下按钮开启恋爱日常"
    },
    {
      id: "m4",
      sender: "me",
      time: "21:41",
      type: "song",
      songTitle: "Supercut",
      songArtist: "Lorde",
      trackIndex: 0
    },
    {
      id: "m5",
      sender: "love",
      time: "21:42",
      type: "text",
      text: "扭蛋机...suki出现(//̀Д/́/)"
    }
  ],

  // 5. PLANTILLAS DE NOTIFICACIONES EMERGENTES
  notifications: [
    {
      style: "wlm",
      title: "Windows Live Messenger",
      user: "かわ (My Love)",
      message: "has just signed in."
    },
    {
      style: "mac-reminder",
      title: "Reminder",
      message: "You're gonna be alright. I love you."
    },
    {
      style: "wlm",
      title: "Windows Live Messenger",
      user: "aaron",
      message: "te envió un zumbido."
    }
  ]
};
