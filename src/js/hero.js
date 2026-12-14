/**
 * hero.js — mounts the hero illustrations and drives depth:
 *  • pointer parallax (layers with data-depth drift at different speeds)
 *  • a warm "lamp" light that follows the pointer
 *  • scroll parallax (copy lags, stage floats)
 * All of it is disabled for `prefers-reduced-motion` and touch-only devices.
 */
import { $, $$, clear } from './utils/dom.js';
import { canAnimatePointer, prefersReducedMotion } from './utils/motion.js';
import { PRODUCTS } from './data.js';
import { renderProductArt } from './art.js';

export function mountHeroArt() {
  $$('[data-art]').forEach((slot) => {
    const p = PRODUCTS.find((x) => x.id === slot.dataset.art);
    if (p) clear(slot).append(renderProductArt(p));
  });
}

export function initHeroMotion() {
  const hero = $('#top');
  if (!hero) return;

  $$('[data-depth]', hero).forEach((el) => el.style.setProperty('--depth', el.dataset.depth));

  let tx = 0;
  let ty = 0; // target (-1…1)
  let cx = 0;
  let cy = 0; // current (eased)
  let running = false;
  let heroVisible = true;

  const apply = () => {
    hero.style.setProperty('--px', cx.toFixed(4));
    hero.style.setProperty('--py', cy.toFixed(4));
  };

  const tick = () => {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    apply();
    if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) requestAnimationFrame(tick);
    else running = false;
  };
  const kick = () => {
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  };

  hero.addEventListener('pointermove', (e) => {
    if (!canAnimatePointer() || !heroVisible) return;
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    tx = (nx - 0.5) * 2;
    ty = (ny - 0.5) * 2;
    hero.style.setProperty('--lx', `${(nx * 100).toFixed(1)}%`);
    hero.style.setProperty('--ly', `${(ny * 100).toFixed(1)}%`);
    kick();
  });
  hero.addEventListener('pointerleave', () => {
    tx = 0;
    ty = 0;
    kick();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => (heroVisible = entry.isIntersecting)).observe(hero);
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (prefersReducedMotion() || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (!heroVisible) return;
      hero.style.setProperty('--sy', String(Math.min(window.scrollY, 900)));
    });
  }, { passive: true });
}
