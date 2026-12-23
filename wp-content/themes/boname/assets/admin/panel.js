// Formularze panelu: wybór zdjęć i filmów, wiersze świąt, ostrzeżenie o niezapisanych zmianach
import { wybierzMedia } from '@boname/admin-media';

document.querySelectorAll('[data-media]').forEach((pole) => {
  const wartosc = pole.querySelector('input[type="hidden"]');
  const podglad = pole.querySelector('[data-podglad]');
  const film = pole.dataset.media === 'video';
  const pokaz = (url, nazwa = '') => {
    podglad.replaceChildren();
    if (film) podglad.append(Object.assign(document.createElement('span'), { textContent: nazwa || 'Film z projektu strony' }));
    else if (url) podglad.append(Object.assign(document.createElement('img'), { src: url, alt: '' }));
    wartosc.dispatchEvent(new Event('change', { bubbles: true }));
  };
  pole.querySelector('[data-wybierz]').addEventListener('click', async () => {
    const [plik] = await wybierzMedia(pole.dataset.media);
    wartosc.value = plik.id;
    pokaz(plik.url, plik.nazwa);
  });
  pole.querySelector('[data-usun]').addEventListener('click', () => {
    wartosc.value = pole.dataset.domyslne;
    pokaz(pole.dataset.domyslnyPodglad);
  });
});

document.querySelectorAll('[data-wiersze]').forEach((tabela) => {
  const cialo = tabela.tBodies[0];
  let nr = cialo.rows.length;
  const wyczysc = (wiersz) => wiersz.querySelectorAll('input').forEach((input) => { if (input.type === 'checkbox') input.checked = false; else input.value = ''; });
  tabela.parentElement.querySelector('[data-dodaj-wiersz]').addEventListener('click', () => {
    const wiersz = cialo.rows[0].cloneNode(true);
    wiersz.querySelectorAll('input').forEach((input) => { input.name = input.name.replace(/\[\d+\]/, `[${nr}]`); });
    nr += 1;
    wyczysc(wiersz);
    cialo.append(wiersz);
    wiersz.querySelector('input').focus();
  });
  cialo.addEventListener('click', (event) => {
    const wiersz = event.target.closest('[data-usun-wiersz]')?.closest('tr');
    if (!wiersz) return;
    if (cialo.rows.length > 1) wiersz.remove(); else wyczysc(wiersz);
    tabela.dispatchEvent(new Event('change', { bubbles: true }));
  });
});

document.querySelectorAll('[data-pilnuj]').forEach((form) => {
  let zmienione = false;
  form.addEventListener('change', () => { zmienione = true; });
  form.addEventListener('submit', () => { zmienione = false; });
  window.addEventListener('beforeunload', (event) => { if (zmienione) event.preventDefault(); });
});
