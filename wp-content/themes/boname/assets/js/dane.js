/** Dane z WordPressa dla skryptów (adres formularza, klucz reCAPTCHA, podziękowanie). */
export const DANE = JSON.parse(document.getElementById('wp-script-module-data-@boname/main')?.textContent || '{}');
