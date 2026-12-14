/**
 * catalog.js — filterable, searchable, sortable product grid with
 * live card tilt + spotlight and a smooth swap transition.
 */
import { $, h, clear } from './utils/dom.js';
import { sanitizeSearch, LIMITS } from './utils/sanitize.js';
import { canAnimatePointer, prefersReducedMotion, rafThrottle } from './utils/motion.js';
import { CATEGORIES, BOUQUET_SUBS, PRODUCTS, BRAND } from './data.js';
import { renderProductArt } from './art.js';
import { addItem } from './bag.js';
import { openQuickView } from './quickview.js';
import { toast } from './toast.js';

const state = { category: 'all', sub: 'all', query: '', sort: 'featured' };
let grid;
let swapTimer = null;
const money = (n) => `${BRAND.currency}${Math.round(n).toLocaleString('en-IN')}`;

const SORTS = {
  featured: null,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

function matches(p) {
  if (state.category !== 'all' && p.category !== state.category) return false;
  if (state.category === 'bouquets' && state.sub !== 'all' && p.sub !== state.sub) return false;
  if (!state.query) return true;
  const hay = `${p.name} ${p.tagline} ${p.desc} ${p.tags.join(' ')} ${p.category} ${p.sub || ''}`.toLowerCase();
  return state.query
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

const compute = () => {
  const list = PRODUCTS.filter(matches);
  const sorter = SORTS[state.sort];
  return sorter ? list.slice().sort(sorter) : list;
};

/* ───────────── tilt + spotlight (fine pointers only) */
function attachTilt(card) {
  const move = rafThrottle((e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    card.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
    card.style.setProperty('--rx', `${((0.5 - y) * 9).toFixed(2)}deg`);
  });
  card.addEventListener('pointermove', (e) => {
    if (canAnimatePointer() && e.pointerType === 'mouse') move(e);
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
}

function cardEl(p, index) {
  const art = h('div', { class: 'card__art', style: { '--art-bg': p.art.bg } }, renderProductArt(p));
  const card = h('article', { class: 'card', style: { '--i': index }, dataset: { id: p.id } },
    h('button', { type: 'button', class: 'card__open', 'aria-label': `Quick view: ${p.name}`, onClick: () => openQuickView(p.id) }, art),
    p.badge && h('span', { class: 'badge badge--float' }, p.badge),
    h('div', { class: 'card__body' },
      h('p', { class: 'card__cat' }, CATEGORIES.find((c) => c.id === p.category)?.label || ''),
      h('h3', { class: 'card__title' }, p.name),
      h('p', { class: 'card__tagline' }, p.tagline),
      h('div', { class: 'card__foot' },
        h('p', { class: 'card__price' }, money(p.price)),
        h('div', { class: 'card__actions' },
          h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => openQuickView(p.id) }, 'Quick view'),
          h('button', {
            type: 'button', class: 'btn btn--primary btn--sm',
            'aria-label': `Add ${p.name} to Inquiry Bag`,
            onClick: () => {
              if (addItem({ id: p.id, name: p.name, variant: p.colors[0].name, price: p.price })) toast(`${p.name} added to your bag.`);
            },
          }, 'Add'),
        ),
      ),
    ),
  );
  attachTilt(card);
  return card;
}

function renderGrid(list) {
  clear(grid);
  list.forEach((p, i) => grid.append(cardEl(p, i)));
  $('#empty').hidden = list.length > 0;
  const n = list.length;
  $('#result-count').textContent = n === 0 ? 'No pieces match.' : `Showing ${n} piece${n === 1 ? '' : 's'}`;
}

function update({ animate = true } = {}) {
  const list = compute();
  clearTimeout(swapTimer);
  if (!animate || prefersReducedMotion()) {
    renderGrid(list);
    return;
  }
  grid.classList.add('is-swapping');
  swapTimer = setTimeout(() => {
    renderGrid(list);
    grid.classList.remove('is-swapping');
  }, 170);
}

/* ───────────── filter chips */
function renderChips() {
  const wrap = clear($('#filters'));
  CATEGORIES.forEach((c) => {
    const count = c.id === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c.id).length;
    wrap.append(h('button', {
      type: 'button', class: `chip${state.category === c.id ? ' is-active' : ''}`,
      'aria-pressed': state.category === c.id ? 'true' : 'false',
      onClick: () => {
        state.category = c.id;
        state.sub = 'all';
        renderChips();
        update();
      },
    }, c.label, h('span', { class: 'chip__n' }, String(count))));
  });

  const subWrap = clear($('#sub-filters'));
  subWrap.hidden = state.category !== 'bouquets';
  BOUQUET_SUBS.forEach((sf) => {
    subWrap.append(h('button', {
      type: 'button', class: `chip chip--sub${state.sub === sf.id ? ' is-active' : ''}`,
      'aria-pressed': state.sub === sf.id ? 'true' : 'false',
      onClick: () => {
        state.sub = sf.id;
        renderChips();
        update();
      },
    }, sf.label));
  });
}

export function initCatalog() {
  grid = $('#product-grid');
  const search = $('#search');
  const hint = $('#search-hint');
  search.setAttribute('maxlength', String(LIMITS.search));

  let debounce;
  search.addEventListener('input', () => {
    const res = sanitizeSearch(search.value);
    if (res.value !== search.value) search.value = res.value;
    hint.textContent = res.stripped ? 'Letters and numbers only — other characters were removed.' : '';
    state.query = res.value.trim();
    $('#search-clear').hidden = !state.query;
    clearTimeout(debounce);
    debounce = setTimeout(update, 140);
  });
  $('#search-form').addEventListener('submit', (e) => e.preventDefault());
  $('#search-clear').addEventListener('click', () => {
    search.value = '';
    state.query = '';
    hint.textContent = '';
    $('#search-clear').hidden = true;
    update();
    search.focus();
  });
  $('#sort').addEventListener('change', (e) => {
    state.sort = Object.prototype.hasOwnProperty.call(SORTS, e.target.value) ? e.target.value : 'featured';
    update();
  });
  $('#empty-reset').addEventListener('click', () => {
    Object.assign(state, { category: 'all', sub: 'all', query: '' });
    search.value = '';
    $('#search-clear').hidden = true;
    renderChips();
    update();
  });

  renderChips();
  update({ animate: false });
}
