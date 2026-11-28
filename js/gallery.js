/**
 * ============================================================================
 * VENTANA DE GALERÍA COLLAGE (js/gallery.js)
 * ============================================================================
 * Preparado para recibir un arreglo dinámico de fotografías locales o remotas
 * mediante `GalleryModule.setPhotos(photoArray)` o directamente en `js/data.js`.
 */
window.GalleryModule = (() => {
  let currentIndex = 0;

  function renderPhoto(photo) {
    if (!photo) return;
    const imgEl = document.getElementById("sb-main-image");
    const timeEl = document.getElementById("sb-photo-time");
    const headEl = document.getElementById("sb-headline");
    const subEl = document.getElementById("sb-subheadline");
    const partnerEl = document.getElementById("sb-partner-name");

    if (imgEl && photo.src) imgEl.src = photo.src;
    if (timeEl && photo.timeLabel) timeEl.textContent = photo.timeLabel;
    if (headEl && photo.headline) headEl.textContent = photo.headline;
    if (subEl && photo.subheadline) subEl.textContent = photo.subheadline;
    if (partnerEl && photo.partnerName) partnerEl.textContent = photo.partnerName;
  }

  function nextPhoto() {
    const list = window.DESKTOP_DATA?.photos || [];
    if (!list.length) return;
    currentIndex = (currentIndex + 1) % list.length;
    renderPhoto(list[currentIndex]);
  }

  function handleLocalPreviewUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    renderPhoto({
      src: objectUrl,
      timeLabel: "LOVE NOW",
      headline: "me him us",
      subheadline: file.name.toUpperCase(),
      partnerName: "my love"
    });
  }

  function init() {
    const list = window.DESKTOP_DATA?.photos || [];
    if (list.length) renderPhoto(list[0]);

    const cycleBtn = document.getElementById("btn-cycle-photo");
    if (cycleBtn) {
      cycleBtn.hidden = !list.length;
      cycleBtn.addEventListener("click", nextPhoto);
    }

    const fileInput = document.getElementById("local-photo-input");
    if (fileInput) fileInput.addEventListener("change", handleLocalPreviewUpload);
  }

  return { init, renderPhoto, nextPhoto };
})();
