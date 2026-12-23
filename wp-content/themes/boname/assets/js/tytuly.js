// Tytuł nigdy nie łamie się po jednym słowie w linii: gdy tak wypada, zmniejsza się do skutku.

const TITLES = 'main h1, main h2, .pick__name, .dish__name, .hero__lead, .page-head__lead, .menu-section__sub';
const STEP = 0.97;
const MIN_SCALE = 0.55;
const MIN_SIZE = 20;

/** Liczba słów w każdej linii; słowa krótsze niż `shortest` się nie liczą. */
function wordsPerLine(title, shortest) {
  const lines = [];
  const add = (rect, count) => {
    const middle = rect.top + rect.height / 2;
    const line = lines.find(({ y }) => Math.abs(y - middle) < rect.height / 2);
    if (line) line.count += count;
    else lines.push({ y: middle, count });
  };
  const real = (text) => text.split(/\s+/).filter((word) => word.length >= shortest).length;
  const split = title.querySelectorAll('.w');
  if (split.length) {
    split.forEach((word) => add(word.getBoundingClientRect(), real(word.textContent)));
    return lines;
  }
  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    for (const match of walker.currentNode.data.matchAll(/\S+/g)) {
      range.setStart(walker.currentNode, match.index);
      range.setEnd(walker.currentNode, match.index + match[0].length);
      const rect = range.getClientRects()[0];
      if (rect) add(rect, real(match[0]));
    }
  }
  return lines;
}

function isBroken(title, shortest) {
  if (title.scrollWidth > title.clientWidth + 2 && getComputedStyle(title).display !== 'inline') return true;
  const lines = wordsPerLine(title, shortest);
  return lines.length > 1 && lines.some(({ count }) => count < 2);
}

function fit(title) {
  title.classList.add('is-fitted');
  title.style.fontSize = '';
  title.style.textWrap = '';
  if (!title.offsetWidth || !isBroken(title, 2)) return;
  const base = parseFloat(getComputedStyle(title).fontSize);
  // Najpierw bez wyjątków; gdy się nie mieści, w linii może zostać np. „w Białymstoku”
  for (const [shortest, scale] of [[2, 0.74], [1, MIN_SCALE], [2, MIN_SCALE]]) {
    const floor = Math.max(MIN_SIZE, base * scale);
    for (let size = base; size >= floor; size *= STEP) {
      title.style.fontSize = `${size.toFixed(1)}px`;
      for (const wrap of ['balance', 'wrap']) {
        title.style.textWrap = wrap;
        if (!isBroken(title, shortest)) return;
      }
    }
  }
  title.style.fontSize = '';
  title.style.textWrap = '';
}

export function initTitles() {
  const titles = [...document.querySelectorAll(TITLES)];
  const fitAll = () => titles.forEach(fit);
  let width = window.innerWidth;
  fitAll();
  document.fonts.ready.then(fitAll);
  window.addEventListener('resize', () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    fitAll();
  });
}
