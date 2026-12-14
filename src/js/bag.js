/**
 * bag.js — the Inquiry Bag: state, persistence (if allowed), drawer UI and the
 * clean DM-ready order summary. Nothing is ever sent anywhere by this site.
 */
import { $, $$, h, clear } from './utils/dom.js';
import { LIMITS, sanitizeNameLive, sanitizeText, validateName, validateNote, bindCleanInput, plain, safeHttpsUrl } from './utils/sanitize.js';
import { KEYS, readJSON, writeJSON } from './utils/storage.js';
import { trapFocus, lockScroll, unlockScroll } from './utils/focus.js';
import { prefersReducedMotion } from './utils/motion.js';
import { BRAND } from './data.js';
import { canRemember, onConsentChange } from './consent.js';
import { toast } from './toast.js';

const MAX_LINES = 30;
const MAX_QTY = 20;
const money = (n) => `${BRAND.currency}${Math.round(n).toLocaleString('en-IN')}`;

let items = [];
const subs = new Set();
const form = { name: '', notes: '' };

/* ───────────── state */
function persist() {
  if (canRemember()) writeJSON(KEYS.bag, items);
}
function emit() {
  persist();
  subs.forEach((cb) => cb(items));
}

/** Re-validate whatever comes back from storage — never trust it blindly. */
function normalise(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = String(raw.id ?? '');
  if (!/^[\w-]{1,48}$/.test(id)) return null;
  const price = Number(raw.price);
  const qty = Math.round(Number(raw.qty));
  if (!Number.isFinite(price) || price < 0 || price > 100000) return null;
  if (!Number.isFinite(qty) || qty < 1) return null;
  return {
    key: String(raw.key ?? id).slice(0, 160).replace(/[^\w|\-. ]/g, ''),
    id,
    name: plain(raw.name, 70),
    variant: plain(raw.variant, 30),
    details: plain(raw.details, 320),
    note: sanitizeText(String(raw.note ?? ''), LIMITS.itemNote).value.trim(),
    price,
    qty: Math.min(qty, MAX_QTY),
  };
}

export function loadBag() {
  if (!canRemember()) return;
  const saved = readJSON(KEYS.bag, []);
  items = Array.isArray(saved) ? saved.map(normalise).filter(Boolean).slice(0, MAX_LINES) : [];
}

export const getItems = () => items.slice();
export const subscribe = (cb) => subs.add(cb);
export const itemCount = () => items.reduce((n, i) => n + i.qty, 0);
export const total = () => items.reduce((n, i) => n + i.qty * i.price, 0);

/**
 * Add a line. Same product + variant + note merges into one line.
 * @returns {boolean} false if the bag is full
 */
export function addItem({ id, name, variant = '', details = '', note = '', price, qty = 1, unique = false }) {
  const cleanNote = sanitizeText(note, LIMITS.itemNote).value.trim();
  const key = unique ? `${id}|${Date.now()}` : `${id}|${variant}|${cleanNote}`.slice(0, 160);
  const existing = items.find((i) => i.key === key);
  if (existing) {
    existing.qty = Math.min(MAX_QTY, existing.qty + qty);
  } else {
    if (items.length >= MAX_LINES) {
      toast('Bag is full — send this lot first!');
      return false;
    }
    const line = normalise({ key, id, name, variant, details, note: cleanNote, price, qty });
    if (!line) return false;
    items.push(line);
  }
  emit();
  bumpBadge();
  return true;
}

function changeQty(key, delta) {
  const line = items.find((i) => i.key === key);
  if (!line) return;
  line.qty += delta;
  if (line.qty < 1) items = items.filter((i) => i.key !== key);
  line.qty = Math.min(MAX_QTY, line.qty);
  emit();
}
function removeLine(key) {
  items = items.filter((i) => i.key !== key);
  emit();
}
export function clearBag() {
  items = [];
  emit();
}

/* ───────────── summary text */
export function buildSummary({ name, notes }) {
  const lines = [];
  lines.push(`Hi ${BRAND.name}! I’d like to ask about these pieces:`);
  lines.push('');
  items.forEach((it, idx) => {
    const bits = [it.variant, it.details].filter(Boolean).join(' · ');
    lines.push(`${idx + 1}. ${it.name}${bits ? ` (${bits})` : ''} × ${it.qty} — ${money(it.price * it.qty)}`);
    if (it.note) lines.push(`   Note: ${it.note}`);
  });
  lines.push('');
  lines.push(`Estimated total: ${money(total())}`);
  if (name) lines.push(`Name: ${name}`);
  if (notes) lines.push(`Notes: ${notes.replace(/\n/g, ' / ')}`);
  lines.push('');
  lines.push('Please confirm availability, final price and timing. Thank you!');
  return lines.join('\n');
}

/* ───────────── UI */
let drawer;
let backdrop;
let releaseTrap = null;
let lastFocus = null;

function bumpBadge() {
  if (prefersReducedMotion()) return;
  $$('[data-bag-count]').forEach((el) => {
    el.classList.remove('bump');
    void el.offsetWidth; // restart animation
    el.classList.add('bump');
  });
}

function lineEl(it) {
  const meta = [it.variant, it.details].filter(Boolean).join(' · ');
  return h('li', { class: 'bag-line' },
    h('div', { class: 'bag-line__main' },
      h('p', { class: 'bag-line__name' }, it.name),
      meta && h('p', { class: 'bag-line__meta' }, meta),
      it.note && h('p', { class: 'bag-line__note' }, `“${it.note}”`),
    ),
    h('div', { class: 'bag-line__side' },
      h('p', { class: 'bag-line__price' }, money(it.price * it.qty)),
      h('div', { class: 'qty', role: 'group', 'aria-label': `Quantity for ${it.name}` },
        h('button', { type: 'button', class: 'qty__btn', 'aria-label': 'Decrease quantity', onClick: () => changeQty(it.key, -1) }, '−'),
        h('span', { class: 'qty__n', 'aria-live': 'polite' }, String(it.qty)),
        h('button', { type: 'button', class: 'qty__btn', 'aria-label': 'Increase quantity', onClick: () => changeQty(it.key, 1) }, '+'),
      ),
      h('button', { type: 'button', class: 'link-btn', onClick: () => removeLine(it.key) }, 'Remove'),
    ),
  );
}

function render() {
  const list = clear($('#bag-items'));
  items.forEach((it) => list.append(lineEl(it)));
  const count = itemCount();
  $$('[data-bag-count]').forEach((el) => {
    el.textContent = String(count);
    el.hidden = count === 0;
  });
  $('#bag-empty').hidden = items.length > 0;
  $('#bag-filled').hidden = items.length === 0;
  $('#bag-total').textContent = money(total());
  refreshSummary();
}

function refreshSummary() {
  const nameCheck = validateName(form.name);
  const notes = validateNote(form.notes).value;
  $('#bag-summary').textContent = items.length
    ? buildSummary({ name: nameCheck.ok ? nameCheck.value : '', notes })
    : 'Add something to the bag and your summary appears here.';
}

export function openBag() {
  if (!drawer || drawer.classList.contains('is-open')) return;
  lastFocus = document.activeElement;
  drawer.removeAttribute('inert');
  drawer.setAttribute('aria-hidden', 'false');
  backdrop.hidden = false;
  requestAnimationFrame(() => {
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
  });
  lockScroll();
  releaseTrap = trapFocus(drawer);
  $('#bag-close').focus({ preventScroll: true });
  $$('[data-open-bag]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
}

export function closeBag() {
  if (!drawer || !drawer.classList.contains('is-open')) return;
  drawer.classList.remove('is-open');
  backdrop.classList.remove('is-open');
  drawer.setAttribute('inert', '');
  drawer.setAttribute('aria-hidden', 'true');
  unlockScroll();
  if (releaseTrap) releaseTrap();
  setTimeout(() => (backdrop.hidden = true), prefersReducedMotion() ? 0 : 350);
  $$('[data-open-bag]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  const ta = h('textarea', { 'aria-hidden': 'true', tabindex: '-1', readonly: true, style: { position: 'fixed', top: '-1000px', opacity: '0' } });
  ta.value = text;
  document.body.append(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

/** Validate then copy. Returns true when the summary was copied. */
async function validateAndCopy() {
  if (!items.length) {
    toast('Your bag is empty — add a piece first.');
    return false;
  }
  const nameCheck = validateName(form.name);
  const err = $('#bag-name-error');
  if (!nameCheck.ok) {
    err.textContent = nameCheck.error;
    $('#bag-name').setAttribute('aria-invalid', 'true');
    $('#bag-name').focus();
    return false;
  }
  err.textContent = '';
  $('#bag-name').removeAttribute('aria-invalid');
  const summary = buildSummary({ name: nameCheck.value, notes: validateNote(form.notes).value });
  const ok = await copyText(summary);
  toast(ok ? 'Copied! Paste it into your DM to @maalkin_s.' : 'Couldn’t copy automatically — select the text and copy it.');
  return ok;
}

export function initBag() {
  drawer = $('#bag-drawer');
  backdrop = $('#bag-backdrop');

  $$('[data-open-bag]').forEach((b) => b.addEventListener('click', openBag));
  $('#bag-close').addEventListener('click', closeBag);
  backdrop.addEventListener('click', closeBag);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeBag();
  });

  bindCleanInput($('#bag-name'), (v) => sanitizeNameLive(v, LIMITS.name), {
    hintEl: $('#bag-name-hint'),
    onClean: (v) => {
      form.name = v;
      $('#bag-name-error').textContent = '';
      $('#bag-name').removeAttribute('aria-invalid');
      refreshSummary();
    },
  });
  const notes = $('#bag-notes');
  bindCleanInput(notes, (v) => sanitizeText(v, LIMITS.note, true), {
    hintEl: $('#bag-notes-hint'),
    onClean: (v) => {
      form.notes = v;
      $('#bag-notes-count').textContent = `${Array.from(v).length}/${LIMITS.note}`;
      refreshSummary();
    },
  });

  $('#bag-copy').addEventListener('click', validateAndCopy);
  $('#bag-copy-dm').addEventListener('click', async () => {
    const ok = await validateAndCopy();
    const url = safeHttpsUrl(BRAND.instagram);
    if (ok && url) window.open(url, '_blank', 'noopener,noreferrer');
  });
  $('#bag-clear').addEventListener('click', () => {
    if (!items.length) return;
    clearBag();
    toast('Bag cleared.');
  });

  subscribe(render);
  onConsentChange(() => persist());
  render();
}
