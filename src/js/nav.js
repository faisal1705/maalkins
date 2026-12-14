/**
 * nav.js — sticky header behaviour: stuck state, scroll "thread" progress,
 * active-section highlighting and the mobile menu.
 */
import { $, $$ } from './utils/dom.js';
import { rafThrottle } from './utils/motion.js';

export function initNav() {
  const header = $('#header');
  const thread = $('#scroll-thread');
  const toggle = $('#menu-toggle');
  const menu = $('#primary-nav');

  const onScroll = rafThrottle(() => {
    header.classList.toggle('is-stuck', window.scrollY > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    thread.style.setProperty('--p', max > 0 ? String(Math.min(1, window.scrollY / max)) : '0');
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  // highlight the link of the section in view
  const links = $$('[data-nav]');
  const sections = links.map((l) => document.getElementById(l.dataset.nav)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          links.forEach((l) => {
            const on = l.dataset.nav === en.target.id;
            l.classList.toggle('is-active', on);
            if (on) l.setAttribute('aria-current', 'location');
            else l.removeAttribute('aria-current');
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((sec) => io.observe(sec));
  }
}
