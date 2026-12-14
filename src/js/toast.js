/** toast.js — polite live-region notifications (textContent only). */
import { $ } from './utils/dom.js';

let timer = null;

export function toast(message, ms = 2800) {
  const node = $('#toast');
  if (!node) return;
  node.textContent = String(message).slice(0, 140);
  node.classList.add('is-visible');
  clearTimeout(timer);
  timer = setTimeout(() => node.classList.remove('is-visible'), ms);
}
