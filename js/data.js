/**
 * ============================================================================
 * CARGA DE CONTENIDO (js/data.js)
 * ============================================================================
 * El contenido editable vive en la carpeta `data/` (ver README.md):
 *   data/conversaciones/  → guiones del chat y horario
 *   data/musica/          → canciones de conversaciones y especiales
 *   data/mensajes.json    → burbujas del escritorio y notificaciones
 *   data/fondos.json      → fondos de pantalla
 */
window.DESKTOP_DATA = {
  photos: [],

  chatAvatars: {
    me: "./assets/avatars/me.png",
    love: "./assets/avatars/love.png"
  },

  playlist: [],
  specialIds: [],
  conversations: [],
  schedule: { zonaHoraria: "America/La_Paz", inicio: "20:00", fin: "03:00" },
  messages: {},
  wallpapers: { minutos: 10, imagenes: [] }
};

window.loadDesktopData = async () => {
  const data = window.DESKTOP_DATA;

  async function readJson(path) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    return response.json();
  }

  // Un archivo con errores no debe detener el resto del escritorio.
  async function tryJson(path, fallback) {
    try {
      return await readJson(path);
    } catch (error) {
      console.error(`No se pudo leer ${path}`, error);
      return fallback;
    }
  }

  const toTrack = (song) => ({
    id: song.id,
    title: song.titulo,
    artist: song.artista,
    audioSrc: encodeURI(song.archivo),
    cover: encodeURI(song.portada)
  });

  const [index, songs, specials, messages, wallpapers] = await Promise.all([
    readJson("data/conversaciones/index.json"),
    tryJson("data/musica/conversaciones.json", { canciones: [] }),
    tryJson("data/musica/especiales.json", { canciones: [] }),
    tryJson("data/mensajes.json", {}),
    tryJson("data/fondos.json", data.wallpapers)
  ]);

  data.schedule = index;
  data.messages = messages;
  data.wallpapers = wallpapers;
  data.playlist = [...songs.canciones, ...specials.canciones].map(toTrack);
  data.specialIds = specials.canciones.map(song => song.id);

  const files = await Promise.all(
    index.conversaciones.map(name => tryJson(`data/conversaciones/${name}`, null))
  );
  data.conversations = files.filter(conv => conv?.id && Array.isArray(conv.mensajes));
};
