/** Lenis + GSAP: wejście nagłówka strony i odsłanianie przy przewijaniu. Bez JS i przy ograniczonym ruchu treść jest widoczna od razu. */
export function initMotion({ reduced }) {
  const { gsap, ScrollTrigger, Lenis } = window;
  // extra: wysokość innych przyklejonych pasków (select działów na telefonie).
  const header = () => document.querySelector('[data-header]')?.offsetHeight ?? 80;
  const cel = (target, extra) => Math.max(0, target.getBoundingClientRect().top + window.scrollY - header() - extra - 16);
  const scrollTo = (target, extra = 0) => window.scrollTo({ top: cel(target, extra), behavior: reduced ? 'auto' : 'smooth' });
  if (reduced || !gsap) return { lenis: null, refresh: () => {}, scrollTo };

  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Przy zasłonie z logo tytuł rusza dopiero, gdy zasłona się podnosi.
  const zaslona = document.documentElement.classList.contains('is-loading') && !document.querySelector('.loader.is-out');
  const wejscie = gsap.from('[data-hero-in]', { y: 28, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12, delay: zaslona ? 0.35 : 0.1, paused: zaslona });
  if (zaslona) document.addEventListener('boname:wejscie', () => wejscie.play(), { once: true });
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  // Cel liczony z położenia elementu: Lenis przy celu-elemencie zatrzymywał się za wcześnie.
  return {
    lenis,
    refresh: () => { lenis?.resize(); ScrollTrigger.refresh(); },
    scrollTo: (target, extra = 0) => {
      if (!lenis) { scrollTo(target, extra); return; }
      lenis.resize();
      lenis.scrollTo(cel(target, extra), { duration: 1 });
    },
  };
}
