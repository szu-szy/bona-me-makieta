// Okno biblioteki mediów WordPressa
const TYTULY = { image: 'Wybierz zdjęcie', video: 'Wybierz film' };

/** Zwraca wybrane pliki: [{ id, url, alt, nazwa }]. */
export function wybierzMedia(rodzaj, wiele = false) {
  return new Promise((resolve) => {
    const okno = window.wp.media({ title: TYTULY[rodzaj], library: { type: rodzaj }, button: { text: 'Użyj' }, multiple: wiele ? 'add' : false });
    okno.on('select', () => resolve(okno.state().get('selection').map((plik) => {
      const dane = plik.toJSON();
      return { id: dane.id, url: dane.sizes?.w480?.url ?? dane.url, alt: dane.alt || '', nazwa: dane.filename };
    })));
    okno.open();
  });
}
