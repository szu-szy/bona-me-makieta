/** Powiększanie zdjęć: <dialog>, strzałki i klawiatura, powrót fokusu na kliknięte zdjęcie. */
export function initLightbox() {
  const dialog = document.querySelector('[data-lightbox-dialog]');
  const triggers = [...document.querySelectorAll('[data-lightbox]')];
  if (!dialog || !triggers.length) return;
  // Obraz powstaje przy pierwszym otwarciu: pusty <img> na stronie byłby „zepsutym obrazem”.
  let img = null;
  const cap = dialog.querySelector('[data-lightbox-cap]');
  let index = 0;
  let opener = null;

  const visible = () => triggers.filter((t) => !t.closest('[hidden]'));
  const show = (i) => {
    const list = visible();
    index = (i + list.length) % list.length;
    const t = list[index];
    if (!img) {
      img = Object.assign(document.createElement('img'), { className: 'lightbox__img' });
      dialog.querySelector('[data-lightbox-fig]').prepend(img);
    }
    img.src = t.dataset.lightbox;
    img.alt = t.querySelector('img')?.alt ?? '';
    cap.textContent = t.dataset.caption ?? t.closest('li')?.querySelector('h3')?.textContent ?? '';
  };
  triggers.forEach((t) => t.addEventListener('click', () => {
    opener = t;
    show(visible().indexOf(t));
    dialog.showModal();
  }));
  dialog.querySelector('[data-lightbox-prev]').addEventListener('click', () => show(index - 1));
  dialog.querySelector('[data-lightbox-next]').addEventListener('click', () => show(index + 1));
  dialog.querySelector('[data-lightbox-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => opener?.focus());
}
