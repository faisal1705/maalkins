/**
 * intro.js — cinematic opening curtain: a yarn thread draws itself, the name
 * is stitched in letter by letter, then the curtain parts to reveal the hero.
 * Skipped instantly for reduced-motion users and on repeat views per tab.
 * Click / Enter / Escape / the Skip button also skips it.
 */
import { $ } from './utils/dom.js';
import { prefersReducedMotion } from './utils/motion.js';
import { KEYS, readJSON, writeJSON } from './utils/storage.js';

const PLAY_MS = 2900;
const LEAVE_MS = 1000;

export function playIntro() {
  const el = $('#intro');
  const body = document.body;

  const finish = () => {
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
    if (el) el.remove();
  };

  if (!el) return Promise.resolve(finish());
  if (prefersReducedMotion() || readJSON(KEYS.intro, false, 'session')) {
    finish();
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let done = false;
    let t1;
    let t2;

    const leave = () => {
      if (done) return;
      done = true;
      clearTimeout(t1);
      writeJSON(KEYS.intro, true, 'session');
      el.classList.add('is-leaving');
      body.classList.add('is-ready'); // hero staging begins under the parting curtain
      t2 = setTimeout(() => {
        finish();
        resolve();
      }, LEAVE_MS);
    };

    body.classList.add('is-loading');
    el.classList.add('is-playing');
    t1 = setTimeout(leave, PLAY_MS);

    const skip = () => {
      clearTimeout(t1);
      clearTimeout(t2);
      leave();
    };
    $('#intro-skip').addEventListener('click', (e) => {
      e.stopPropagation();
      skip();
    });
    el.addEventListener('click', skip);
    window.addEventListener('keydown', (e) => {
      if (!done && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) skip();
    });
  });
}
