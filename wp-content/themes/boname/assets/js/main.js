import { initNav } from '@boname/nav';
import { initMotion } from '@boname/motion';
import { initToday } from '@boname/today';
import { initLightbox } from '@boname/lightbox';
import { initMenu } from '@boname/menu';
import { initForm } from '@boname/form';
import { initPomiar } from '@boname/pomiar';
import { initTitles } from '@boname/tytuly';

// Moduł rusza przed skryptami defer (GSAP, Lenis); DOMContentLoaded przychodzi dopiero po nich.
function start() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = initMotion({ reduced });
  initNav({ lenis: motion.lenis });
  initToday();
  initLightbox();
  initMenu({ scrollTo: motion.scrollTo, refresh: motion.refresh });
  initForm();
  initPomiar();
  initTitles();
}

if (window.gsap || document.readyState === 'complete') start();
else document.addEventListener('DOMContentLoaded', start, { once: true });
