/**
 * ============================================================================
 * FONDO DE PANTALLA ROTATIVO (js/wallpaper.js)
 * ============================================================================
 * Cambia cada N minutos entre las imágenes listadas en data/fondos.json.
 */
window.WallpaperModule = (() => {
  let current = "";

  function update() {
    const { minutos, imagenes } = window.DESKTOP_DATA.wallpapers;
    const img = document.getElementById("desktop-wallpaper");
    if (!img || !imagenes.length) return;

    const next = imagenes[Math.floor(Date.now() / (minutos * 60000)) % imagenes.length];
    if (next === current) return;
    current = next;

    // Se precarga para que no haya un parpadeo en blanco.
    const preload = new Image();
    preload.onload = () => { img.src = preload.src; };
    preload.src = next;
  }

  function init() {
    update();
    setInterval(update, 5000);
  }

  return { init };
})();
