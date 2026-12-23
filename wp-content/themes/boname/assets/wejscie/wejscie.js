/** Zasłona z logo przy pierwszym wejściu w wizycie. Zwykły skrypt zaraz za zasłoną: decyzja zapada przed pierwszym obrazem. */
(() => {
  const root = document.documentElement;
  const zaslona = document.querySelector('.loader');
  const KLUCZ = 'boname-wejscie';
  let byla = true;
  try { byla = sessionStorage.getItem(KLUCZ) === '1'; sessionStorage.setItem(KLUCZ, '1'); } catch { /* pamięć zablokowana: bez zasłony */ }
  if (!zaslona || byla || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  root.classList.add('is-loading');
  const czekaj = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  const strona = new Promise((ok) => { if (document.readyState === 'complete') ok(); else window.addEventListener('load', ok, { once: true }); });
  // Najkrócej 1,2 s (logo i linia), najdłużej 3 s, nawet gdy zdjęcia ładują się dłużej.
  Promise.all([czekaj(1200), Promise.race([strona, czekaj(3000)])]).then(async () => {
    zaslona.classList.add('is-out');
    document.dispatchEvent(new CustomEvent('boname:wejscie'));
    await czekaj(850);
    root.classList.remove('is-loading');
  });
})();
