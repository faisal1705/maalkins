/**
 * sanitize.js — strict input cleanup + validation.
 *
 * Philosophy: allow-list, not block-list. Anything that is not a letter, number,
 * or a short list of friendly punctuation marks is dropped. HTML brackets, quotes
 * that could break attributes, backticks, backslashes and control / bidi
 * characters never survive. Results are also length-limited by code point.
 */

export const LIMITS = Object.freeze({
  search: 40,
  name: 30,
  from: 24,
  note: 200,
  itemNote: 80,
  tag: 60,
});

// Zero-width, bidi override and control characters (keeps \n handled separately).
const INVISIBLES = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;

const PATTERNS = {
  // letters, marks, numbers, space and a handful of punctuation
  search: /[^\p{L}\p{M}\p{N} '’&-]/gu,
  name: /[^\p{L}\p{M} .'’_-]/gu,
  text: /[^\p{L}\p{M}\p{N} \n.,!?'’"“”:;()&@#/+*%₹$_…~-]/gu,
};

const clip = (str, max) => Array.from(str).slice(0, max).join('');

function baseClean(input, pattern, max, { multiline = false } = {}) {
  let raw = typeof input === 'string' ? input : '';
  raw = raw.normalize('NFKC').replace(/\r\n?/g, '\n').replace(INVISIBLES, '');
  let out = raw.replace(pattern, '');
  if (multiline) {
    out = out.replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n');
  } else {
    out = out.replace(/\s+/g, ' ');
  }
  out = out.replace(/^\s+/, ''); // keep trailing space so typing "two words" works live
  const value = clip(out, max);
  return {
    value,
    stripped: Array.from(raw.trim()).length > Array.from(out.trim()).length, // unsupported chars removed
    truncated: Array.from(out).length > max,
  };
}

export const sanitizeSearch = (input) => baseClean(input, PATTERNS.search, LIMITS.search);
export const sanitizeNameLive = (input, max = LIMITS.name) => baseClean(input, PATTERNS.name, max);
export const sanitizeText = (input, max = LIMITS.note, multiline = false) =>
  baseClean(input, PATTERNS.text, max, { multiline });

/** Final validation before using a name in a summary. Empty is allowed (optional). */
export function validateName(input, max = LIMITS.name) {
  const { value } = sanitizeNameLive(input, max);
  const v = value.trim();
  if (!v) return { ok: true, value: '' };
  if ((v.match(/\p{L}/gu) || []).length < 2) {
    return { ok: false, value: v, error: 'Use at least 2 letters for your name.' };
  }
  return { ok: true, value: v };
}

export function validateNote(input, max = LIMITS.note, multiline = true) {
  const { value } = sanitizeText(input, max, multiline);
  return { ok: true, value: value.trim() };
}

/** Escape-free plain text for labels coming from our own static data. */
export const plain = (v, max = 120) => baseClean(String(v ?? ''), PATTERNS.text, max).value.trim();

/** Restrict external links to https:. Returns a normalised URL string or null. */
export function safeHttpsUrl(url) {
  try {
    const u = new URL(String(url));
    return u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

/** Same-origin relative image paths only (e.g. "assets/rose.webp"). */
export function safeImagePath(path) {
  if (typeof path !== 'string') return null;
  return /^[\w\-./]+\.(jpe?g|png|webp|avif)$/i.test(path) && !path.includes('..') && !path.startsWith('//')
    ? path
    : null;
}

/** Bind a text input so it is cleaned as the user types. Returns nothing. */
export function bindCleanInput(input, cleaner, { onClean, hintEl } = {}) {
  const run = () => {
    const before = input.value;
    const res = cleaner(before);
    if (res.value !== before) input.value = res.value;
    if (hintEl) {
      hintEl.textContent = res.stripped
        ? 'Some characters aren’t supported and were removed.'
        : res.truncated
          ? 'Length limit reached.'
          : '';
    }
    if (onClean) onClean(res.value);
  };
  input.addEventListener('input', run);
  input.addEventListener('blur', () => {
    input.value = input.value.trim();
    if (onClean) onClean(input.value);
  });
}
