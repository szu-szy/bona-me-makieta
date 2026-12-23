/** Nagłówek z tłem po przewinięciu i szuflada menu: Esc, pułapka fokusu, powrót fokusu, blokada przewijania. */
export function initNav({ lenis }) {
  const header = document.querySelector('[data-header]');
  const onScroll = () => header?.classList.toggle('is-solid', window.scrollY > 40 || !document.querySelector('.hero, .page-head'));
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const burger = document.querySelector('[data-burger]');
  const drawer = document.querySelector('[data-drawer]');
  if (!burger || !drawer) return;
  const panel = drawer.querySelector('.drawer__panel');
  let hideTimer = 0;

  const focusable = () => [...panel.querySelectorAll('a[href], button:not([disabled])')];
  const open = () => {
    clearTimeout(hideTimer);
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    burger.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('is-locked');
    lenis?.stop();
    focusable()[0]?.focus();
  };
  const close = (wroc = true) => {
    drawer.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('is-locked');
    lenis?.start();
    hideTimer = setTimeout(() => { drawer.hidden = true; }, 400);
    if (wroc) burger.focus();
  };

  burger.addEventListener('click', open);
  drawer.querySelector('[data-drawer-close]')?.addEventListener('click', () => close());
  drawer.addEventListener('click', (e) => { if (e.target === drawer) close(); });
  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const items = focusable();
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  panel.querySelectorAll('a[href]').forEach((a) => a.addEventListener('click', () => close(false)));
  window.matchMedia('(min-width: 901px)').addEventListener('change', (m) => { if (m.matches && !drawer.hidden) close(false); });
}
