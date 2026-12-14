/**
 * router.js — a tiny hash router for two "pages" in one static file:
 *   (home)       → #site
 *   #/cookies    → #cookies-page
 * In-page anchors (#shop, #faq…) scroll smoothly and also work from the cookies page.
 */
import { $ } from './utils/dom.js';
import { prefersReducedMotion, observeReveals } from './utils/motion.js';

const TITLES = {
  home: 'Maalkin_s — handmade chaos, stitched with sarcasm',
  cookies: 'Cookies & Local Storage — Maalkin_s',
};

let current = 'home';

function show(page) {
  const cookies = page === 'cookies';
  $('#site').hidden = cookies;
  $('#cookies-page').hidden = !cookies;
  document.body.classList.toggle('page-cookies', cookies);
  document.title = TITLES[page];
  current = page;
  if (cookies) {
    window.scrollTo(0, 0);
    document.dispatchEvent(new CustomEvent('maalkin:cookies-shown'));
    $('#cookies-title').focus({ preventScroll: true });
  }
  observeReveals();
}

function scrollToId(id) {
  const target = id ? document.getElementById(id) : null;
  if (!target) {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    return;
  }
  target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  // move keyboard focus with the scroll so screen-reader users land in the section
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

function route() {
  const hash = window.location.hash;
  if (hash === '#/cookies') show('cookies');
  else show('home');
}

export function initRouter() {
  window.addEventListener('hashchange', route);

  document.addEventListener('click', (e) => {
    const a = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    const href = a.getAttribute('href');
    if (href === '#/cookies') return; // let the hash change drive the router
    e.preventDefault();
    const id = href.slice(1);
    const wasCookies = current === 'cookies';
    if (wasCookies) show('home');
    history.pushState(null, '', id ? `#${id}` : window.location.pathname + window.location.search);
    // wait a frame so the home view has laid out before scrolling
    requestAnimationFrame(() => scrollToId(id));
  });

  route();
}
