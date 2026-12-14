/**
 * cookies.js — the Cookies & Local Storage page (hash route #/cookies).
 * Renders the storage inventory, a real preference switch and reset controls.
 */
import { $, h, clear } from './utils/dom.js';
import { STORAGE_ITEMS } from './data.js';
import { hasValue } from './utils/storage.js';
import { getConsent, onConsentChange, setConsent, resetAll } from './consent.js';
import { toast } from './toast.js';

function renderTable() {
  const body = clear($('#storage-rows'));
  STORAGE_ITEMS.forEach((it) => {
    const kind = it.type === 'sessionStorage' ? 'session' : 'local';
    const stored = hasValue(it.key, kind);
    body.append(h('tr', {},
      h('td', { 'data-label': 'Name' }, h('code', {}, it.key)),
      h('td', { 'data-label': 'Where' }, it.type),
      h('td', { 'data-label': 'Category' }, h('span', { class: `pill pill--${it.category.toLowerCase()}` }, it.category)),
      h('td', { 'data-label': 'Why' }, it.purpose),
      h('td', { 'data-label': 'Lasts' }, it.duration),
      h('td', { 'data-label': 'On this device' }, stored ? 'Stored now' : 'Not stored'),
    ));
  });
}

function syncControls() {
  const c = getConsent();
  $('#cp-functional').checked = c.functional;
  $('#cp-status').textContent = c.decided
    ? `Current choice: ${c.functional ? 'remembering your bag & notes on this device' : 'essentials only'}.`
    : 'You haven’t chosen yet. Until you do, nothing is remembered.';
  renderTable();
}

export function initCookiesPage() {
  $('#cp-save').addEventListener('click', () => {
    setConsent({ functional: $('#cp-functional').checked });
    toast('Preferences saved.');
  });
  $('#cp-accept').addEventListener('click', () => {
    setConsent({ functional: true });
    toast('Remembering is on.');
  });
  $('#cp-essential').addEventListener('click', () => {
    setConsent({ functional: false });
    toast('Essentials only. Saved bag & notes were erased.');
  });
  $('#cp-reset').addEventListener('click', () => {
    resetAll();
    toast('Everything this site stored has been erased.');
  });
  onConsentChange(syncControls);
  syncControls();
  // keep table honest when the page is shown again
  document.addEventListener('maalkin:cookies-shown', syncControls);
}
