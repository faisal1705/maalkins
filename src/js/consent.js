/**
 * consent.js — cookie / local-storage preferences.
 *
 * Maalkin_s sets NO cookies and runs NO analytics. The only thing worth asking
 * about is whether the site may *remember* your bag and order notes on this
 * device (localStorage). Choice is stored under an "essential" key.
 */
import { $ } from './utils/dom.js';
import { KEYS, readJSON, writeJSON, remove, clearAllOwned } from './utils/storage.js';

let state = { decided: false, functional: false };
const listeners = new Set();

export const getConsent = () => ({ ...state });
export const canRemember = () => state.functional;
export const onConsentChange = (cb) => listeners.add(cb);

function notify() {
  listeners.forEach((cb) => cb(getConsent()));
}

export function loadConsent() {
  const saved = readJSON(KEYS.consent, null);
  if (saved && typeof saved === 'object' && typeof saved.functional === 'boolean') {
    state = { decided: true, functional: saved.functional };
  }
  return getConsent();
}

export function setConsent({ functional }) {
  state = { decided: true, functional: Boolean(functional) };
  writeJSON(KEYS.consent, { functional: state.functional, v: 1 });
  if (!state.functional) {
    // Withdrawing consent also wipes anything previously remembered.
    remove(KEYS.bag);
    remove(KEYS.notes);
  }
  notify();
  syncBanner();
}

/** Erase everything this site stored, reset to "undecided" and show the banner. */
export function resetAll() {
  clearAllOwned();
  state = { decided: false, functional: false };
  notify();
  syncBanner();
}

function syncBanner() {
  const banner = $('#cookie-banner');
  if (banner) banner.hidden = state.decided;
}

export function initConsentBanner() {
  const banner = $('#cookie-banner');
  if (!banner) return;
  $('#cb-accept').addEventListener('click', () => setConsent({ functional: true }));
  $('#cb-essential').addEventListener('click', () => setConsent({ functional: false }));
  syncBanner();
}
