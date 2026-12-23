/** Dzisiejsze godziny: zdanie w hero i wyróżniony wiersz w tabeli. Godziny z Konfiguracji strony (te same liczy serwer). */
import { DANE } from '@boname/dane';

const KIEDY = ['W niedzielę', 'W poniedziałek', 'We wtorek', 'W środę', 'W czwartek', 'W piątek', 'W sobotę'];
const godz = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Przedziały w danym dniu: najpierw dni wyjątkowe, potem zwykły tydzień. */
const przedzialy = (d) => {
  const { tydzien = {}, wyjatki = [] } = DANE.godziny ?? {};
  const dzien = iso(d);
  const w = wyjatki.find((x) => dzien >= x.od && dzien <= x.do);
  return w ? w.godziny : (tydzien[d.getDay()] ?? []);
};

const stan = (teraz) => {
  const minuty = teraz.getHours() * 60 + teraz.getMinutes();
  for (const [od, doo] of przedzialy(teraz)) {
    if (minuty < od) return `Dziś otwieramy o ${godz(od)}`;
    if (minuty < doo) return `Dziś otwarte do ${godz(doo)}`;
  }
  for (let i = 1; i <= 7; i += 1) {
    const d = new Date(teraz);
    d.setDate(d.getDate() + i);
    const p = przedzialy(d);
    if (p.length) return `${i === 1 ? 'Jutro' : KIEDY[d.getDay()]} otwieramy o ${godz(p[0][0])}`;
  }
  return '';
};

export function initToday() {
  if (!DANE.godziny) return;
  const now = new Date();
  const tekst = stan(now);
  if (tekst) document.querySelectorAll('[data-dzis]').forEach((el) => { el.textContent = tekst; });
  document.querySelectorAll('tr[data-dni]').forEach((tr) => {
    if (tr.dataset.dni.split(',').map(Number).includes(now.getDay())) tr.classList.add('is-today');
  });
}
