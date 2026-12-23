/** Karta dań: wyszukiwarka, działy (lista na komputerze, select na telefonie), podświetlenie bieżącego działu. */
export function initMenu({ scrollTo, refresh }) {
  const input = document.querySelector('[data-search-input]');
  const sections = [...document.querySelectorAll('[data-section]')];
  if (!input || !sections.length) return;
  const clear = document.querySelector('[data-search-clear]');
  const status = document.querySelector('[data-search-status]');
  const empty = document.querySelector('[data-search-empty]');
  const links = [...document.querySelectorAll('[data-menu-links] a')];
  const jump = document.querySelector('[data-menu-jump]');
  const nav = document.querySelector('.card__nav');
  // Na telefonie pasek z selectem jest przyklejony pod nagłówkiem i zasłoniłby tytuł działu.
  const pasek = () => (jump && getComputedStyle(jump).display !== 'none' ? nav.offsetHeight : 0);
  const idz = (target) => scrollTo(target, pasek());

  const odmiana = (n) => (n === 1 ? 'pozycję' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'pozycje' : 'pozycji');
  const filtruj = () => {
    const q = input.value.trim().toLowerCase();
    let ile = 0;
    sections.forEach((s) => {
      let wSekcji = 0;
      const dzial = s.querySelector('.menu-section__head')?.textContent.toLowerCase() ?? '';
      const caly = q && dzial.includes(q);
      s.querySelectorAll('[data-search]').forEach((item) => {
        const pasuje = !q || caly || item.dataset.search.includes(q);
        item.hidden = !pasuje;
        if (pasuje) wSekcji += 1;
      });
      s.hidden = wSekcji === 0;
      ile += wSekcji;
    });
    clear.hidden = !q;
    empty.hidden = !q || ile > 0;
    status.textContent = q ? (ile ? `Znaleźliśmy ${ile} ${odmiana(ile)}.` : 'Nie znaleźliśmy dania o tej nazwie.') : '';
    links.forEach((a) => { a.parentElement.hidden = document.getElementById(a.hash.slice(1))?.hidden ?? false; });
    jump?.querySelectorAll('option').forEach((o) => { o.hidden = document.getElementById(o.value)?.hidden ?? false; });
    refresh?.();
  };
  input.addEventListener('input', filtruj);
  clear.addEventListener('click', () => { input.value = ''; filtruj(); input.focus(); });

  links.forEach((a) => a.addEventListener('click', (e) => {
    const target = document.getElementById(a.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    idz(target);
    history.replaceState(null, '', a.hash);
  }));
  jump?.addEventListener('change', () => {
    const target = document.getElementById(jump.value);
    if (target) idz(target);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-active', a.hash === `#${en.target.id}`));
      if (jump) jump.value = en.target.id;
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  sections.forEach((s) => io.observe(s));
}
