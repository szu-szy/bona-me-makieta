// Google Tag Manager z identyfikatorem z panelu (Hotel > Konfiguracja strony). Zgody: CookieYes, Consent Mode ustawia szablon CookieYes w GTM.
(() => {
  const id = document.currentScript?.dataset.gtm;
  if (!id) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.append(s);
})();
