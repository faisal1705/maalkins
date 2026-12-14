/**
 * main.js — boots Maalkin_s. Order matters a little:
 *  consent → bag (needs consent to restore) → UI modules → intro.
 */
import { loadConsent, initConsentBanner } from './consent.js';
import { loadBag, initBag } from './bag.js';
import { initCatalog } from './catalog.js';
import { initQuickView } from './quickview.js';
import { initBuilder } from './builder.js';
import { initContent } from './content.js';
import { initCookiesPage } from './cookies.js';
import { initNav } from './nav.js';
import { initRouter } from './router.js';
import { mountHeroArt, initHeroMotion } from './hero.js';
import { playIntro } from './intro.js';
import { observeReveals } from './utils/motion.js';

let started = false;

export function boot() {
  if (started) return; // React StrictMode may call effects twice in dev
  started = true;

  loadConsent();
  loadBag();

  initConsentBanner();
  initBag();
  initQuickView();
  mountHeroArt();
  initCatalog();
  initBuilder();
  initContent();
  initCookiesPage();
  initNav();
  initHeroMotion();
  initRouter();
  observeReveals();

  playIntro();
}
