/**
 * dom.js — tiny, XSS-safe DOM helpers.
 *
 * Everything dynamic in this site is rendered through `h()` / `s()`, which only
 * ever use createElement + textContent + setAttribute. There is no innerHTML
 * anywhere in the code base, so user-supplied text can never become markup.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/** Only https:, in-page (#...) or simple relative asset paths may reach href/src. */
function isSafeUrlAttr(value) {
  const v = String(value).trim();
  if (v.startsWith('#')) return true;
  if (/^[\w\-./]+$/.test(v) && !v.includes('..')) return true; // relative asset path
  try {
    return new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
}

function appendChildren(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

function applyProps(node, props) {
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.setAttribute('class', value);
    else if (key === 'text') node.textContent = String(value);
    else if (key === 'dataset') Object.entries(value).forEach(([k, v]) => (node.dataset[k] = String(v)));
    else if (key === 'style' && typeof value === 'object') {
      Object.entries(value).forEach(([k, v]) => node.style.setProperty(k, String(v)));
    } else if (key.startsWith('on')) {
      // Only real functions can be listeners — never strings (no inline handlers).
      if (typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if ((key === 'href' || key === 'src') && !isSafeUrlAttr(value)) {
      continue; // silently drop unsafe URLs
    } else node.setAttribute(key, value === true ? '' : String(value));
  }
}

/** Create an HTML element. h('button', {class:'btn', onClick: fn}, 'Label') */
export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  applyProps(node, props);
  appendChildren(node, children);
  return node;
}

/** Create an SVG element (namespace aware). */
export function s(tag, props = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'text') node.textContent = String(value);
    else if (key.startsWith('on')) continue; // never attach handlers via SVG props
    else node.setAttribute(key, String(value));
  }
  appendChildren(node, children);
  return node;
}

export function clear(node) {
  node.replaceChildren();
  return node;
}
