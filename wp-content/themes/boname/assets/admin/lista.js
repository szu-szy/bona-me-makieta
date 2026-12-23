// Edytor listy w panelu: działy i pozycje z dodawaniem, zmianą kolejności, ukrywaniem, usuwaniem i historią zapisów
import { wybierzMedia } from '@boname/admin-media';

const miejsce = document.querySelector('[data-lista]');
const K = miejsce ? JSON.parse(document.querySelector('[data-lista-dane]').textContent) : null;

let stan = K && { wersja: K.wersja, grupy: K.grupy, podglady: K.podglady, kopie: K.kopie };
let zmienione = false;
let numer = 0;
const otwarte = new Set();

/** el('button', { class: 'x', onclick }, 'tekst', dziecko) */
function el(tag, atrybuty = {}, ...dzieci) {
  const element = document.createElement(tag);
  Object.entries(atrybuty).forEach(([nazwa, wartosc]) => {
    if (nazwa.startsWith('on')) element.addEventListener(nazwa.slice(2), wartosc);
    else if (typeof wartosc === 'boolean') element[nazwa] = wartosc;
    else if (wartosc !== undefined) element.setAttribute(nazwa, wartosc);
  });
  element.append(...dzieci.filter((d) => d !== null && d !== undefined));
  return element;
}

const pasek = el('div', { class: 'pk-zapis' });
const komunikat = el('p', { class: 'pk-komunikat', role: 'status' });

function zmiana() {
  zmienione = true;
  komunikat.className = 'pk-komunikat';
  komunikat.textContent = 'Masz niezapisane zmiany.';
}

/** Pole powiązane z obiektem: zmiana w polu od razu trafia do danych. */
function pole(obiekt, klucz, [typ, etykieta, opcje]) {
  numer += 1;
  const id = `pk-l-${numer}`;
  const ustaw = (wartosc) => { obiekt[klucz] = wartosc; zmiana(); };
  if (typ === 'zdjecie') return poleZdjecia(obiekt, klucz, etykieta, ustaw);
  if (typ === 'tak') {
    return el('div', { class: 'pk-pole pk-pole--tak' }, el('label', {}, el('input', { type: 'checkbox', checked: Boolean(obiekt[klucz]), onchange: (e) => ustaw(e.target.checked) }), ` ${etykieta}`));
  }
  let kontrolka;
  if (typ === 'dlugi') {
    kontrolka = el('textarea', { id, rows: '2', oninput: (e) => ustaw(e.target.value) });
    kontrolka.value = obiekt[klucz] ?? '';
  } else if (typ === 'wybor') {
    kontrolka = el('select', { id, onchange: (e) => ustaw(e.target.value) }, ...Object.entries(opcje).map(([w, opis]) => el('option', { value: w, selected: String(obiekt[klucz] ?? '') === w }, opis)));
  } else {
    kontrolka = el('input', { id, type: typ === 'data' ? 'date' : 'text', value: String(obiekt[klucz] ?? ''), oninput: (e) => ustaw(e.target.value) });
    if (typ === 'cena') kontrolka.inputMode = 'decimal';
  }
  return el('div', { class: `pk-pole pk-pole--${typ}` }, el('label', { for: id }, etykieta), kontrolka);
}

function poleZdjecia(obiekt, klucz, etykieta, ustaw) {
  const podglad = el('div', { class: 'pk-media__podglad' });
  const rysuj = () => podglad.replaceChildren(...(obiekt[klucz] && stan.podglady[obiekt[klucz]] ? [el('img', { src: stan.podglady[obiekt[klucz]], alt: '' })] : []));
  rysuj();
  return el('div', { class: 'pk-pole pk-media' },
    el('span', { class: 'pk-etykieta' }, etykieta), podglad,
    el('div', { class: 'pk-media__przyciski' },
      el('button', { type: 'button', class: 'button', onclick: async () => {
        const [plik] = await wybierzMedia('image');
        stan.podglady[plik.id] = plik.url;
        ustaw(plik.id);
        rysuj();
      } }, K.lista === 'galeria' ? 'Zmień zdjęcie' : 'Wybierz zdjęcie'),
      K.lista === 'galeria' ? '' : el('button', { type: 'button', class: 'button-link', onclick: () => { ustaw(0); rysuj(); } }, 'Usuń zdjęcie')));
}

const ikona = (znak, opis, onclick, disabled = false) => el('button', { type: 'button', class: 'button pk-strzalka', 'aria-label': opis, title: opis, onclick, disabled }, znak);

/** Przesuwa element w tablicy i wraca fokusem na ten sam przycisk. */
function przesun(tablica, i, o, fokus) {
  [tablica[i], tablica[i + o]] = [tablica[i + o], tablica[i]];
  zmiana();
  rysuj();
  const przyciski = miejsce.querySelector(`[data-klucz="${fokus}-${i + o}"]`)?.querySelectorAll('.pk-strzalka');
  (przyciski?.[o < 0 ? 0 : 1].disabled ? przyciski[o < 0 ? 1 : 0] : przyciski?.[o < 0 ? 0 : 1])?.focus();
}

function usun(tablica, i, nazwa) {
  const [element] = tablica.splice(i, 1);
  zmiana();
  rysuj();
  komunikat.textContent = `Usunięte: ${nazwa}. `;
  komunikat.append(el('button', { type: 'button', class: 'button', onclick: () => { tablica.splice(i, 0, element); zmiana(); rysuj(); } }, 'Cofnij usunięcie'));
}

function wiersz(grupa, pozycja, i) {
  const pola = K.pola[grupa.id] ?? K.polaNowe;
  const nazwa = pozycja.nazwa || K.slowa.nowa;
  const widoczna = el('input', { type: 'checkbox', checked: Boolean(pozycja.widoczna), onchange: (e) => { pozycja.widoczna = e.target.checked; element.classList.toggle('jest-ukryta', !pozycja.widoczna); zmiana(); } });
  const element = el('li', { class: `pk-wiersz${pozycja.widoczna ? '' : ' jest-ukryta'}`, 'data-klucz': `${grupa.id}-${i}`, 'data-szukaj': `${pozycja.nazwa ?? ''} ${pozycja.opis ?? ''}`.toLowerCase() },
    el('div', { class: 'pk-wiersz__pola' }, ...Object.entries(pola).map(([klucz, opis]) => pole(pozycja, klucz, opis))),
    el('div', { class: 'pk-wiersz__narzedzia' },
      el('label', { class: 'pk-widoczna' }, widoczna, ' Widoczne na stronie'),
      ikona('↑', `Przesuń wyżej: ${nazwa}`, () => przesun(grupa.pozycje, i, -1, grupa.id), i === 0),
      ikona('↓', `Przesuń niżej: ${nazwa}`, () => przesun(grupa.pozycje, i, 1, grupa.id), i === grupa.pozycje.length - 1),
      el('button', { type: 'button', class: 'button-link pk-usun', onclick: () => usun(grupa.pozycje, i, nazwa) }, 'Usuń')));
  return element;
}

async function dodaj(grupa) {
  const limit = K.stale[grupa.id]?.[2] ?? 200;
  let nowe = [{}];
  if (K.lista === 'galeria') {
    const pliki = await wybierzMedia('image', true);
    pliki.forEach((plik) => { stan.podglady[plik.id] = plik.url; });
    nowe = pliki.map((plik) => ({ zdjecie: plik.id, nazwa: plik.alt }));
  }
  const miejsca = limit - grupa.pozycje.length;
  if (miejsca <= 0 || nowe.length > miejsca) {
    komunikat.className = 'pk-komunikat pk-komunikat--blad';
    komunikat.textContent = `W tym dziale mieści się najwyżej ${limit}. Najpierw coś usuń.`;
    if (miejsca <= 0) return;
  }
  grupa.pozycje.push(...nowe.slice(0, miejsca).map((p) => ({ widoczna: true, ...p })));
  otwarte.add(grupa.id);
  if (nowe.length <= miejsca) zmiana(); else zmienione = true;
  rysuj();
  const ostatni = miejsce.querySelector(`[data-klucz="${grupa.id}-${grupa.pozycje.length - 1}"]`);
  ostatni.scrollIntoView({ block: 'center' });
  ostatni.querySelector('input[type="text"]')?.focus();
}

function dzial(grupa, i) {
  const opis = K.stale[grupa.id]?.[1];
  const ustawienia = Object.entries(K.polaGrupy);
  const ukryte = grupa.pozycje.filter((p) => !p.widoczna).length;
  const ile = `${grupa.pozycje.length}${ukryte ? `, ukryte: ${ukryte}` : ''}${grupa.widoczna ? '' : ', cały dział ukryty'}`;
  return el('details', { class: 'pk-karta', open: otwarte.has(grupa.id), 'data-klucz': `dzial-${i}`, ontoggle: (e) => { if (miejsce.querySelector('#pk-szukaj')?.value.trim()) return; if (e.target.open) otwarte.add(grupa.id); else otwarte.delete(grupa.id); } },
    el('summary', {}, el('h2', {}, grupa.nazwa || 'Nowy dział'), el('span', { class: 'pk-ile' }, ile)),
    el('div', { class: 'pk-karta__tresc' },
      opis ? el('p', { class: 'pk-opis' }, opis) : null,
      K.wolne ? el('div', { class: 'pk-wiersz__narzedzia' },
        el('label', { class: 'pk-widoczna' }, el('input', { type: 'checkbox', checked: Boolean(grupa.widoczna), onchange: (e) => { grupa.widoczna = e.target.checked; zmiana(); } }), ' Dział widoczny na stronie'),
        ikona('↑', `Przesuń dział wyżej: ${grupa.nazwa}`, () => przesun(stan.grupy, i, -1, 'dzial'), i === 0),
        ikona('↓', `Przesuń dział niżej: ${grupa.nazwa}`, () => przesun(stan.grupy, i, 1, 'dzial'), i === stan.grupy.length - 1),
        el('button', { type: 'button', class: 'button-link pk-usun', onclick: () => usun(stan.grupy, i, `dział ${grupa.nazwa}`) }, 'Usuń dział')) : null,
      ustawienia.length ? el('details', { class: 'pk-ustawienia', open: !grupa.nazwa }, el('summary', {}, 'Nazwa i ustawienia działu'), el('div', { class: 'pk-siatka' }, ...ustawienia.map(([klucz, p]) => pole(grupa, klucz, p)))) : null,
      el('ol', { class: `pk-wiersze pk-wiersze--${K.lista}` }, ...grupa.pozycje.map((p, n) => wiersz(grupa, p, n))),
      el('button', { type: 'button', class: 'button', onclick: () => dodaj(grupa) }, K.slowa.dodaj)));
}

function narzedzia() {
  const wybor = el('select', { id: 'pk-dokad' }, ...stan.grupy.map((g) => el('option', { value: g.id }, g.nazwa || 'Nowy dział')));
  const szukaj = el('input', { type: 'search', id: 'pk-szukaj', oninput: (e) => {
    const fraza = e.target.value.trim().toLowerCase();
    miejsce.querySelectorAll('.pk-karta').forEach((karta, i) => {
      const trafione = [...karta.querySelectorAll('.pk-wiersz')].filter((w) => { w.hidden = Boolean(fraza) && !w.dataset.szukaj.includes(fraza); return !w.hidden; });
      karta.hidden = Boolean(fraza) && !trafione.length;
      karta.open = fraza ? true : otwarte.has(stan.grupy[i].id);
    });
  } });
  return el('div', { class: 'pk-narzedzia' },
    el('div', { class: 'pk-pole' }, el('label', { for: 'pk-dokad' }, 'Dział'), wybor),
    el('button', { type: 'button', class: 'button button-primary', onclick: () => dodaj(stan.grupy.find((g) => g.id === wybor.value)) }, K.slowa.dodaj),
    K.wolne ? el('button', { type: 'button', class: 'button', onclick: () => {
      const id = `nowy-${Date.now()}`;
      stan.grupy.push({ id, nowy: true, widoczna: true, pozycje: [] });
      otwarte.add(id);
      zmiana();
      rysuj();
      const karta = miejsce.querySelector(`[data-klucz="dzial-${stan.grupy.length - 1}"]`);
      karta.scrollIntoView({ block: 'center' });
      karta.querySelector('input[type="text"]').focus();
    } }, 'Dodaj dział') : null,
    K.lista === 'menu' ? el('div', { class: 'pk-pole pk-szukaj' }, el('label', { for: 'pk-szukaj' }, 'Szukaj dania'), szukaj) : null);
}

function historia() {
  if (!stan.kopie.length) return null;
  const wybor = el('select', { id: 'pk-kopie' }, ...stan.kopie.map((k) => el('option', { value: k.wersja }, k.opis)));
  return el('div', { class: 'pk-narzedzia pk-historia' },
    el('div', { class: 'pk-pole' }, el('label', { for: 'pk-kopie' }, 'Wcześniejsze wersje'), wybor),
    el('button', { type: 'button', class: 'button', onclick: () => wyslij({ przywroc: Number(wybor.value) }, 'Przywrócone. Ta wersja jest już na stronie.') }, 'Przywróć tę wersję'));
}

async function wyslij(dane, sukces) {
  komunikat.className = 'pk-komunikat';
  komunikat.textContent = 'Zapisuję…';
  try {
    const odp = await fetch(K.adres, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': K.nonce }, body: JSON.stringify({ wersja: stan.wersja, ...dane }) });
    const wynik = await odp.json();
    if (!odp.ok) throw new Error(wynik.komunikat ?? wynik.message ?? 'Nie udało się zapisać.');
    const nowe = stan.grupy.map((g, i) => (otwarte.has(g.id) ? i : -1)).filter((i) => i >= 0);
    stan = wynik;
    if (K.wolne) { otwarte.clear(); nowe.forEach((i) => stan.grupy[i] && otwarte.add(stan.grupy[i].id)); }
    zmienione = false;
    rysuj();
    komunikat.className = 'pk-komunikat pk-komunikat--ok';
    komunikat.textContent = sukces;
  } catch (blad) {
    komunikat.className = 'pk-komunikat pk-komunikat--blad';
    komunikat.textContent = blad instanceof TypeError ? 'Brak połączenia. Zmiany nie są zapisane, spróbuj ponownie.' : blad.message;
  }
}

function zapisz() {
  const bezNazwy = K.wolne && stan.grupy.find((g) => !g.nazwa?.trim());
  if (bezNazwy) {
    komunikat.className = 'pk-komunikat pk-komunikat--blad';
    komunikat.textContent = 'Wpisz nazwę nowego działu.';
    return;
  }
  const grupy = stan.grupy.map(({ nowy, ...g }) => (nowy ? { ...g, id: '' } : g));
  wyslij({ grupy }, 'Zapisane. Zmiany są już na stronie.');
}

function rysuj() {
  miejsce.replaceChildren(...[narzedzia(), el('div', {}, ...stan.grupy.map(dzial)), historia(), pasek].filter(Boolean));
}

if (K) {
  if (stan.grupy.length <= 2) stan.grupy.forEach((g) => otwarte.add(g.id));
  pasek.append(el('button', { type: 'button', class: 'button button-primary button-hero', onclick: zapisz }, 'Zapisz zmiany'), komunikat);
  rysuj();
  window.addEventListener('beforeunload', (event) => { if (zmienione) event.preventDefault(); });
}
