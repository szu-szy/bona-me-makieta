/** Zapytanie o stolik: komunikaty przy polach, fokus na pierwszym błędzie, reCAPTCHA v3 (gdy są klucze), wysyłka do WordPressa, jedno generate_lead i po 200 ms strona podziękowania. */
import { DANE } from '@boname/dane';
import { zdarzenie } from '@boname/pomiar';

let recaptcha = null;
/** Skrypt Google ładujemy dopiero, gdy ktoś zacznie wypełniać formularz. */
const loadRecaptcha = () => {
  if (!DANE.recaptcha || recaptcha) return recaptcha;
  recaptcha = new Promise((ok) => {
    const s = document.createElement('script');
    s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(DANE.recaptcha)}`;
    s.onload = () => window.grecaptcha.ready(ok);
    s.onerror = () => ok();
    document.head.append(s);
  });
  return recaptcha;
};

/** Czas na wysłanie zdarzenia przez GTM przed przejściem na stronę podziękowania. */
const PRZEJSCIE_MS = 200;

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function initForm() {
  const form = document.querySelector('[data-form]');
  if (!form) return;
  const status = form.querySelector('[data-form-status]');
  const submit = form.querySelector('[data-form-submit]');
  const napisPrzycisku = submit.textContent;
  const startedAt = Date.now();
  form.querySelector('[name="data"]')?.setAttribute('min', iso(new Date()));
  // Domyślne komunikaty z HTML, żeby po błędzie z serwera wrócić do nich.
  const domyslne = new Map([...form.querySelectorAll('.field__error')].map((p) => [p.id, p.textContent]));

  const pokaz = (el, msg) => {
    const err = document.getElementById(el.getAttribute('aria-describedby') ?? '');
    el.setAttribute('aria-invalid', String(Boolean(msg)));
    if (!err) return;
    err.textContent = msg || domyslne.get(err.id) || '';
    err.hidden = !msg;
  };
  const telefonOk = (v) => /^(\+?48)?\d{9}$/.test(v.replace(/[\s()-]/g, ''));
  /** Stan komunikatu: wysylanie (tylko dla czytników ekranu), ok, blad. */
  const komunikat = (tekst, stan = '') => {
    status.textContent = tekst;
    if (stan) status.dataset.stan = stan; else delete status.dataset.stan;
  };
  const wysylanie = (tak) => {
    form.classList.toggle('is-sending', tak);
    form.setAttribute('aria-busy', String(tak));
    submit.setAttribute('aria-disabled', String(tak));
    submit.textContent = tak ? 'Wysyłam…' : napisPrzycisku;
  };
  const check = (el) => {
    let ok = el.checkValidity();
    if (ok && el.name === 'telefon') ok = telefonOk(el.value);
    pokaz(el, ok ? '' : domyslne.get(el.getAttribute('aria-describedby')) || 'Popraw to pole.');
    return ok;
  };

  form.addEventListener('focusin', loadRecaptcha, { once: true });
  // Powrót przyciskiem „wstecz” ze strony podziękowania: formularz znów gotowy do wysłania.
  window.addEventListener('pageshow', (e) => { if (e.persisted) { wysylanie(false); komunikat(''); form.reset(); } });
  form.querySelectorAll('[aria-describedby]').forEach((el) => {
    el.addEventListener('blur', () => { if (el.value) check(el); });
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.classList.contains('is-sending')) return;
    komunikat('');
    const fields = [...form.querySelectorAll('[aria-describedby]')];
    const firstBad = fields.map((el) => (check(el) ? null : el)).find(Boolean);
    if (firstBad) { firstBad.focus(); return; }
    wysylanie(true);
    komunikat('Wysyłam…', 'wysylanie');
    try {
      const body = new FormData(form);
      body.set('czas', String(Date.now() - startedAt));
      if (DANE.recaptcha) {
        await loadRecaptcha();
        if (window.grecaptcha) body.set('recaptcha', await window.grecaptcha.execute(DANE.recaptcha, { action: 'stolik' }));
      }
      const res = await fetch(DANE.formularz || form.action, { method: 'POST', body, headers: { Accept: 'application/json' } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const bledy = Object.entries(json.bledy || {});
        bledy.forEach(([name, msg]) => { const f = form.elements[name]; if (f) pokaz(f, msg); });
        if (bledy.length) form.elements[bledy[0][0]]?.focus();
        throw new Error(json.komunikat || 'Nie udało się wysłać zapytania.');
      }
      zdarzenie('generate_lead', { form_type: 'stolik' });
      komunikat(json.komunikat, 'ok');
      if (DANE.dziekujemy) {
        submit.textContent = 'Wysłane';
        setTimeout(() => { location.href = DANE.dziekujemy; }, PRZEJSCIE_MS);
        return;
      }
      form.reset();
      wysylanie(false);
    } catch (err) {
      // TypeError = brak odpowiedzi serwera (sieć), wtedy komunikat przeglądarki jest po angielsku.
      komunikat(err instanceof TypeError ? 'Nie udało się wysłać zapytania. Sprawdź połączenie z internetem.' : err.message, 'blad');
      wysylanie(false);
    }
  });
}
