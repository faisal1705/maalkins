/**
 * motion.js — motion preferences + shared scroll-reveal helper.
 * Honors `prefers-reduced-motion: reduce`: reveals happen instantly,
 * parallax / tilt / intro are skipped entirely.
 */

const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const fineQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

export const prefersReducedMotion = () => reducedQuery.matches;
export const hasFinePointer = () => fineQuery.matches;
export const canAnimatePointer = () => !reducedQuery.matches && fineQuery.matches;

export function onReducedMotionChange(cb) {
  reducedQuery.addEventListener('change', () => cb(reducedQuery.matches));
}

let observer = null;

/** Mark elements with [data-reveal] and they fade/rise in as they scroll into view. */
export function observeReveals(root = document) {
  const targets = Array.from(root.querySelectorAll('[data-reveal]:not(.in)'));
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    targets.forEach((t) => t.classList.add('in'));
    return;
  }
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
  }
  targets.forEach((t) => observer.observe(t));
}

/** requestAnimationFrame throttle for pointer/scroll handlers. */
export function rafThrottle(fn) {
  let queued = false;
  let lastArgs;
  return (...args) => {
    lastArgs = args;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn(...lastArgs);
    });
  };
}
