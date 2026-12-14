/**
 * builder.js — "Bouquet & Gift Vibe Preview".
 * A live SVG bouquet re-renders as you tweak flowers, stem count, colour, wrap,
 * charm and vibe. The gift-tag text is user input, so it is sanitised and
 * only ever written with textContent.
 */
import { $, h, clear } from './utils/dom.js';
import { LIMITS, bindCleanInput, sanitizeNameLive, sanitizeText } from './utils/sanitize.js';
import { prefersReducedMotion } from './utils/motion.js';
import { BUILDER, BRAND } from './data.js';
import { bouquetSVG } from './art.js';
import { addItem } from './bag.js';
import { toast } from './toast.js';

const money = (n) => `${BRAND.currency}${Math.round(n).toLocaleString('en-IN')}`;

const state = {
  flower: 'rose',
  count: 7,
  color: BUILDER.flowers[0].defaultColor,
  wrap: 'kraft',
  charm: false,
  vibe: 'sweet',
  tag: '',
  from: '',
};

/** Accessible radio group made of real <input type=radio> inside styled labels. */
function radioGroup(container, name, options, getValue, onPick, decorate) {
  clear(container);
  options.forEach((opt) => {
    const id = `${name}-${opt.id}`;
    const input = h('input', { type: 'radio', name, id, value: opt.id, class: 'pick__input' });
    input.checked = getValue() === opt.id;
    input.addEventListener('change', () => onPick(opt));
    container.append(h('div', { class: 'pick' }, input, h('label', { for: id, class: 'pick__label' }, ...decorate(opt))));
  });
}

function estimate() {
  const flower = BUILDER.flowers.find((f) => f.id === state.flower);
  const wrap = BUILDER.wraps.find((w) => w.id === state.wrap);
  const stems = state.count * flower.perStem;
  return stems + (state.count > 1 ? wrap.fee : 0) + (state.charm ? BUILDER.charmFee : 0);
}

function describe() {
  const flower = BUILDER.flowers.find((f) => f.id === state.flower);
  const color = BUILDER.colors.find((c) => c.hex === state.color);
  const wrap = BUILDER.wraps.find((w) => w.id === state.wrap);
  const stemWord = state.count === 1 ? 'single stem' : `${state.count} stems`;
  const parts = [`${stemWord}`, flower.label.toLowerCase()];
  if (state.flower !== 'sunflower' && color) parts.push(`${color.name.toLowerCase()} yarn`);
  if (state.count > 1) parts.push(`${wrap.label.toLowerCase()} wrap`);
  if (state.charm) parts.push('keychain charm');
  return parts;
}

let rafId = 0;
function paint() {
  const vibe = BUILDER.vibes.find((v) => v.id === state.vibe);
  const stage = $('#bq-stage');
  stage.style.setProperty('--glow', vibe.glow);

  const art = bouquetSVG({
    flower: state.flower, count: state.count, main: state.color, wrap: state.wrap, charm: state.charm,
    label: `Preview: ${describe().join(', ')}`,
  });
  const holder = $('#bq-art');
  clear(holder).append(art);
  if (!prefersReducedMotion()) {
    holder.classList.remove('pop');
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => holder.classList.add('pop'));
  }

  $('#bq-count-out').textContent = String(state.count);
  $('#bq-quip').textContent = vibe.quip;
  $('#bq-tag-text').textContent = state.tag || vibe.tagHint;
  $('#bq-tag-from').textContent = state.from ? `— ${state.from}` : '';
  $('#bq-summary-line').textContent = describe().join(' · ');
  $('#bq-price').textContent = money(estimate());
  $('#bq-wraps-wrap').classList.toggle('is-muted', state.count === 1);
}

function renderColorChoices() {
  const container = $('#bq-colors');
  clear(container);
  BUILDER.colors.forEach((c) => {
    const id = `bq-color-${c.name}`;
    const input = h('input', { type: 'radio', name: 'bq-color', id, value: c.hex, class: 'pick__input' });
    input.checked = state.color === c.hex;
    input.addEventListener('change', () => {
      state.color = c.hex;
      paint();
    });
    container.append(h('div', { class: 'pick pick--swatch' }, input,
      h('label', { for: id, class: 'pick__label pick__label--swatch', title: c.name, style: { '--sw': c.hex } }, h('span', { class: 'sr-only' }, c.name))));
  });
}

export function initBuilder() {
  radioGroup($('#bq-flowers'), 'bq-flower', BUILDER.flowers, () => state.flower, (opt) => {
    state.flower = opt.id;
    if (opt.id === 'sunflower') state.color = '#f2b632';
    else if (opt.id === 'lily' && state.color === '#f2b632') state.color = '#ee9eac';
    else if (opt.id === 'rose' && state.color === '#f2b632') state.color = '#b3162f';
    renderColorChoices();
    paint();
  }, (o) => [o.label, h('small', {}, `${money(o.perStem)}/stem`)]);

  renderColorChoices();

  radioGroup($('#bq-wraps'), 'bq-wrap', BUILDER.wraps, () => state.wrap, (opt) => {
    state.wrap = opt.id;
    paint();
  }, (o) => [h('span', { class: 'dot', style: { '--sw': o.hex } }), o.label]);

  radioGroup($('#bq-vibes'), 'bq-vibe', BUILDER.vibes, () => state.vibe, (opt) => {
    state.vibe = opt.id;
    paint();
  }, (o) => [h('span', { class: 'dot', style: { '--sw': o.glow } }), o.label]);

  const range = $('#bq-count');
  range.min = String(BUILDER.minStems);
  range.max = String(BUILDER.maxStems);
  range.value = String(state.count);
  range.addEventListener('input', () => {
    const n = Math.round(Number(range.value));
    state.count = Number.isFinite(n) ? Math.min(BUILDER.maxStems, Math.max(BUILDER.minStems, n)) : 7;
    paint();
  });

  $('#bq-charm').addEventListener('change', (e) => {
    state.charm = e.target.checked;
    paint();
  });

  bindCleanInput($('#bq-tag'), (v) => sanitizeText(v, LIMITS.tag), {
    hintEl: $('#bq-tag-hint'),
    onClean: (v) => { state.tag = v.trim(); paint(); },
  });
  bindCleanInput($('#bq-from'), (v) => sanitizeNameLive(v, LIMITS.from), {
    hintEl: $('#bq-from-hint'),
    onClean: (v) => { state.from = v.trim(); paint(); },
  });

  $('#bq-add').addEventListener('click', () => {
    const vibe = BUILDER.vibes.find((v) => v.id === state.vibe);
    const tagBits = [state.tag && `card “${state.tag}”`, state.from && `from ${state.from}`].filter(Boolean).join(', ');
    const details = [...describe(), `vibe: ${vibe.label}`, tagBits].filter(Boolean).join(', ');
    const ok = addItem({
      id: 'custom-bouquet', name: 'Custom bouquet', variant: '', details, price: estimate(), unique: true,
    });
    if (ok) toast('Custom bouquet added to your bag.');
  });

  paint();
  // make sure the first paint doesn't replay the pop animation on load
  $('#bq-art').classList.add('pop');
}
