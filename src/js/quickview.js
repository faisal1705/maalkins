/**
 * quickview.js — product quick-view modal built on the native <dialog>
 * (free focus trap + Esc handling). Content is rendered with DOM calls only.
 */
import { $, h, clear } from './utils/dom.js';
import { LIMITS, bindCleanInput, sanitizeText } from './utils/sanitize.js';
import { lockScroll, unlockScroll } from './utils/focus.js';
import { PRODUCTS, BRAND } from './data.js';
import { renderProductArt } from './art.js';
import { addItem } from './bag.js';
import { toast } from './toast.js';

let dialog;
let lastFocus = null;

const money = (n) => `${BRAND.currency}${Math.round(n).toLocaleString('en-IN')}`;

export function openQuickView(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product || !dialog) return;
  lastFocus = document.activeElement;

  let color = product.colors[0];
  let note = '';

  const artBox = h('div', { class: 'qv__art', style: { '--art-bg': product.art.bg } });
  const paintArt = () => clear(artBox).append(renderProductArt(product, color.hex));
  paintArt();

  const swatches = h('div', { class: 'swatches', role: 'radiogroup', 'aria-label': 'Yarn colour' });
  const colorLabel = h('span', { class: 'qv__colorname' }, color.name);
  product.colors.forEach((c, i) => {
    const btn = h('button', {
      type: 'button', class: `swatch${i === 0 ? ' is-active' : ''}`, role: 'radio',
      'aria-checked': i === 0 ? 'true' : 'false', 'aria-label': c.name, title: c.name,
      style: { '--sw': c.hex },
      onClick: () => {
        color = c;
        colorLabel.textContent = c.name;
        swatches.querySelectorAll('.swatch').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
        });
        paintArt();
      },
    });
    swatches.append(btn);
  });

  const noteInput = h('input', { type: 'text', id: 'qv-note', maxlength: LIMITS.itemNote, autocomplete: 'off', placeholder: 'e.g. “bigger please” or “gift wrap”' });
  const noteHint = h('p', { class: 'field-hint', 'aria-live': 'polite' });
  bindCleanInput(noteInput, (v) => sanitizeText(v, LIMITS.itemNote), { hintEl: noteHint, onClean: (v) => (note = v) });

  const details = h('dl', { class: 'qv__details' });
  Object.entries(product.details).forEach(([k, v]) => details.append(h('dt', {}, k), h('dd', {}, v)));

  const content = h('div', { class: 'qv__grid' },
    artBox,
    h('div', { class: 'qv__info' },
      product.badge && h('span', { class: 'badge' }, product.badge),
      h('h2', { class: 'qv__title', id: 'qv-title' }, product.name),
      h('p', { class: 'qv__tagline' }, product.tagline),
      h('p', { class: 'qv__desc' }, product.desc),
      details,
      h('div', { class: 'qv__field' }, h('p', { class: 'label' }, 'Yarn colour: ', colorLabel), swatches),
      h('div', { class: 'qv__field' }, h('label', { class: 'label', for: 'qv-note' }, 'Note for this piece (optional)'), noteInput, noteHint),
      h('div', { class: 'qv__buy' },
        h('p', { class: 'qv__price' }, money(product.price), h('small', {}, ' indicative')),
        h('button', {
          type: 'button', class: 'btn btn--primary',
          onClick: () => {
            const ok = addItem({ id: product.id, name: product.name, variant: color.name, price: product.price, note });
            if (ok) {
              toast(`${product.name} added to your bag.`);
              dialog.close();
            }
          },
        }, 'Add to Inquiry Bag'),
      ),
    ),
  );

  clear($('#qv-content')).append(
    h('button', { type: 'button', class: 'qv__close', 'aria-label': 'Close quick view', onClick: () => dialog.close() }, '✕'),
    content,
  );
  dialog.showModal();
  lockScroll();
}

export function initQuickView() {
  dialog = $('#quickview');
  // click on the dimmed backdrop (the dialog element itself) closes
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    unlockScroll();
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  });
}
