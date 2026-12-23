// Pomiar kontaktu: kliknięcie e-maila i telefonu, skopiowanie numeru albo adresu, pobranie PDF.
/** Zdarzenie do dataLayer (GTM przekazuje je do GA4 i Google Ads). */
export const zdarzenie = (event, dane = {}) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...dane });
};

export function initPomiar() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    if (/^(mailto|tel):/.test(a.href)) {
      const tel = a.href.startsWith('tel:');
      zdarzenie(tel ? 'phone_click' : 'email_click', { link_url: a.href.replace(/^(mailto|tel):/, '') });
    } else if (/\.pdf($|\?)/i.test(a.href)) {
      zdarzenie('file_download', { link_url: a.href });
    }
  });
  document.addEventListener('copy', () => {
    const t = String(getSelection() || '').trim();
    if (/@[\w-]+\./.test(t)) zdarzenie('email_copy');
    else if (t.replace(/\D/g, '').length >= 9) zdarzenie('phone_copy');
  });
}
