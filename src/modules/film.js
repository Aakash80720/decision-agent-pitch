// The film opens in a dialog and is only downloaded when someone asks for it.
export function startFilm(source) {
  if (!source) return;
  const dialog = document.getElementById('film');
  const video = dialog.querySelector('video');
  for (const button of document.querySelectorAll('[data-film]')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      video.src ||= source;
      dialog.showModal();
      video.play().catch(() => {}); // the browser may want a press on its own play button
    });
  }
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => video.pause());
}
