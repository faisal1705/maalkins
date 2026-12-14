/**
 * content.js — renders the data-driven sections: How Ordering Works, the
 * Exhibition & Pop-Up timeline, Customer Love, the Order Notes pinboard, FAQ.
 */
import { $, h, clear } from './utils/dom.js';
import { LIMITS, bindCleanInput, sanitizeNameLive, sanitizeText, validateName, validateNote } from './utils/sanitize.js';
import { KEYS, readJSON, writeJSON } from './utils/storage.js';
import { STEPS, POPUPS, REVIEWS, FAQS, NOTE_SEEDS } from './data.js';
import { canRemember, onConsentChange } from './consent.js';
import { observeReveals } from './utils/motion.js';
import { toast } from './toast.js';

/* ───────────── How ordering works */
export function renderSteps() {
  const list = clear($('#steps'));
  STEPS.forEach((st, i) => {
    list.append(h('li', { class: 'step', 'data-reveal': '', style: { '--d': `${i * 90}ms` } },
      h('span', { class: 'step__n', 'aria-hidden': 'true' }, st.n),
      h('h3', { class: 'step__title' }, st.title),
      h('p', {}, st.text),
    ));
  });
}

/* ───────────── Pop-up timeline */
export function renderTimeline() {
  const list = clear($('#timeline'));
  POPUPS.forEach((p, i) => {
    list.append(h('li', { class: `tl tl--${p.status}${i % 2 ? ' tl--right' : ''}`, 'data-reveal': '' },
      h('span', { class: 'tl__dot', 'aria-hidden': 'true' }),
      h('div', { class: 'tl__card' },
        h('div', { class: 'tl__meta' },
          h('span', { class: `badge ${p.status === 'next' ? 'badge--hot' : 'badge--paper'}` }, p.badge),
          h('span', { class: 'tl__when' }, `${p.when} · ${p.where}`),
        ),
        h('h3', { class: 'tl__title' }, p.title),
        h('p', {}, p.text),
        h('ul', { class: 'tl__tags' }, ...p.highlights.map((t) => h('li', {}, t))),
      ),
    ));
  });
}

/* ───────────── Customer love */
export function renderReviews() {
  const box = clear($('#reviews'));
  REVIEWS.forEach((r, i) => {
    box.append(h('figure', { class: 'quote', 'data-reveal': '', style: { '--d': `${i * 80}ms`, '--tilt': `${[-1.4, 1, -0.6, 1.5, -1][i % 5]}deg` } },
      h('blockquote', {}, `“${r.quote}”`),
      h('figcaption', {}, h('strong', {}, r.name), ` · ${r.item}`),
    ));
  });
}

/* ───────────── Order notes pinboard (local to this device) */
let notes = [];
const NOTE_COLORS = ['blush', 'sage', 'butter', 'kraft'];

function loadNotes() {
  const saved = canRemember() ? readJSON(KEYS.notes, null) : null;
  if (Array.isArray(saved)) {
    notes = saved
      .map((n) => ({
        id: String(n?.id ?? '').replace(/[^\w-]/g, '').slice(0, 40),
        name: sanitizeNameLive(String(n?.name ?? ''), LIMITS.name).value.trim(),
        text: sanitizeText(String(n?.text ?? ''), LIMITS.note, true).value.trim(),
      }))
      .filter((n) => n.id && n.text)
      .slice(0, 8);
  } else if (!notes.length) {
    notes = NOTE_SEEDS.map((n) => ({ ...n }));
  }
}

function saveNotes() {
  if (canRemember()) writeJSON(KEYS.notes, notes.filter((n) => !n.id.startsWith('seed')));
}

function renderNotes() {
  const board = clear($('#note-board'));
  notes.forEach((n, i) => {
    const isSeed = n.id.startsWith('seed');
    board.append(h('li', { class: `note note--${NOTE_COLORS[i % NOTE_COLORS.length]}`, style: { '--r': `${[-2, 1.6, -1, 2.2, -1.6][i % 5]}deg` } },
      h('span', { class: 'note__pin', 'aria-hidden': 'true' }),
      h('p', { class: 'note__text' }, n.text),
      h('p', { class: 'note__by' }, n.name ? `— ${n.name}` : '— anonymous'),
      !isSeed && h('button', {
        type: 'button', class: 'note__x', 'aria-label': 'Remove this note',
        onClick: () => { notes = notes.filter((x) => x.id !== n.id); saveNotes(); renderNotes(); },
      }, '✕'),
    ));
  });
  $('#note-storage-hint').textContent = canRemember()
    ? 'Saved on this device only.'
    : 'Not remembered after you leave — allow “Functional” on the Cookies page to keep notes.';
}

function initNoteForm() {
  const name = $('#note-name');
  const text = $('#note-text');
  const nameErr = $('#note-name-error');
  const textErr = $('#note-text-error');

  bindCleanInput(name, (v) => sanitizeNameLive(v, LIMITS.name), { hintEl: $('#note-name-hint'), onClean: () => (nameErr.textContent = '') });
  bindCleanInput(text, (v) => sanitizeText(v, LIMITS.note, true), {
    hintEl: $('#note-text-hint'),
    onClean: (v) => { textErr.textContent = ''; $('#note-count').textContent = `${Array.from(v).length}/${LIMITS.note}`; },
  });

  $('#note-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const n = validateName(name.value);
    const t = validateNote(text.value, LIMITS.note, true);
    nameErr.textContent = n.ok ? '' : n.error;
    const letters = (t.value.match(/\p{L}/gu) || []).length;
    textErr.textContent = letters < 3 ? 'Write at least a few words for your note.' : '';
    if (!n.ok) return name.focus();
    if (letters < 3) return text.focus();

    const id = `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    notes = [{ id, name: n.value, text: t.value }, ...notes.filter((x) => !x.id.startsWith('seed'))].slice(0, 8);
    saveNotes();
    renderNotes();
    name.value = '';
    text.value = '';
    $('#note-count').textContent = `0/${LIMITS.note}`;
    toast('Note pinned. It stays on this device.');
  });
}

export function initNotes() {
  loadNotes();
  renderNotes();
  initNoteForm();
  onConsentChange(() => {
    saveNotes();
    renderNotes();
  });
}

/* ───────────── FAQ accordion */
export function renderFaq() {
  const list = clear($('#faq-list'));
  FAQS.forEach((f, i) => {
    const btn = h('button', { type: 'button', class: 'faq__q', id: `faq-q-${i}`, 'aria-expanded': 'false', 'aria-controls': `faq-a-${i}` },
      h('span', {}, f.q), h('span', { class: 'faq__icon', 'aria-hidden': 'true' }));
    const panel = h('div', { class: 'faq__a', id: `faq-a-${i}`, role: 'region', 'aria-labelledby': `faq-q-${i}` },
      h('div', { class: 'faq__a-inner' }, h('p', {}, f.a)));
    const item = h('div', { class: 'faq__item', 'data-reveal': '' }, h('h3', {}, btn), panel);
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      // one open at a time keeps the list calm
      list.querySelectorAll('.faq__item').forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
    list.append(item);
  });
}

export function initContent() {
  renderSteps();
  renderTimeline();
  renderReviews();
  renderFaq();
  initNotes();
  observeReveals();
}
