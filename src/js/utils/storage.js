/**
 * storage.js — every localStorage / sessionStorage touch goes through here,
 * always wrapped in try/catch (private mode, blocked storage, quota, bad JSON).
 * Nothing stored here is ever a secret: no passwords, tokens or personal IDs.
 */

export const KEYS = Object.freeze({
  consent: 'maalkin.consent', // essential: remembers your cookie choice
  bag: 'maalkin.bag', // functional: Inquiry Bag contents
  notes: 'maalkin.notes', // functional: order-note pinboard (this device only)
  intro: 'maalkin.intro', // session only: skip the opening curtain on repeat views
});

const area = (kind) => (kind === 'session' ? window.sessionStorage : window.localStorage);

export function readJSON(key, fallback = null, kind = 'local') {
  try {
    const raw = area(kind).getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value, kind = 'local') {
  try {
    area(kind).setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function remove(key, kind = 'local') {
  try {
    area(kind).removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/** Remove every key this site owns (used by "Clear saved data"). */
export function clearAllOwned() {
  Object.values(KEYS).forEach((k) => {
    remove(k, 'local');
    remove(k, 'session');
  });
}

/** Read the raw size of what we store, for the cookies page. */
export function hasValue(key, kind = 'local') {
  try {
    return area(kind).getItem(key) != null;
  } catch {
    return false;
  }
}
