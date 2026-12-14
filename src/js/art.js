/**
 * art.js — procedural crochet illustrations (SVG), built with safe DOM calls.
 *
 * Every product gets an illustrated "photo" so the site looks finished before
 * real photography exists. `renderProductArt()` prefers `product.image` when
 * it is a safe relative path, so swapping in photos is a data-only change.
 */
import { s, h } from './utils/dom.js';
import { safeImagePath } from './utils/sanitize.js';

const VB = '0 0 200 220';

/* ───────────── colour helpers */
function parseHex(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  const n = parseInt(m ? m[1] : '888888', 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** amt −1…0 darkens, 0…1 lightens */
export function shade(hex, amt) {
  const [r, g, b] = parseHex(hex);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  const f = (v) => Math.round((t - v) * p + v);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

const STITCH = { fill: 'none', stroke: 'rgba(255,255,255,.6)', 'stroke-width': 1.4, 'stroke-dasharray': '2 3.4', 'stroke-linecap': 'round' };
const stitchPath = (d, extra = {}) => s('path', { d, ...STITCH, ...extra });
const stitchCircle = (cx, cy, r) => s('circle', { cx, cy, r, ...STITCH });
const INK = '#2a1519';
const LEAF = '#6f9560';

/* ───────────── flower primitives (unit radius ≈ 20, centred at 0,0) */
function rose(color) {
  return s('g', {},
    s('circle', { r: 20, fill: shade(color, -0.2) }),
    s('circle', { r: 16.5, fill: color }),
    s('path', {
      d: 'M0 -12 C 9 -12 12 -2 6 5 C 1 10 -9 8 -10 0 C -11 -8 -2 -11 2 -9 C 8 -7 7 0 3 2 C 0 3.5 -3 2 -3 0',
      fill: 'none', stroke: shade(color, -0.4), 'stroke-width': 2.2, 'stroke-linecap': 'round',
    }),
    s('circle', { r: 18.4, ...STITCH }),
  );
}

function sunflower(color) {
  const petals = [];
  for (let i = 0; i < 14; i += 1) {
    petals.push(s('ellipse', { cx: 0, cy: -15, rx: 4.4, ry: 8.5, fill: shade(color, -0.12), transform: `rotate(${(i * 360) / 14})` }));
  }
  for (let i = 0; i < 14; i += 1) {
    petals.push(s('ellipse', { cx: 0, cy: -13, rx: 4, ry: 7.5, fill: color, transform: `rotate(${(i * 360) / 14 + 12.8})` }));
  }
  const seeds = [];
  [[0, 0], [-3.5, -3], [3.5, -3], [-4, 3], [4, 3], [0, 5.5], [0, -6]].forEach(([x, y]) =>
    seeds.push(s('circle', { cx: x, cy: y, r: 1, fill: '#d9a45a' })));
  return s('g', {}, ...petals,
    s('circle', { r: 9.5, fill: '#5a3416' }),
    s('circle', { r: 9.5, ...STITCH, 'stroke-width': 1.1 }),
    ...seeds,
  );
}

function lily(color) {
  const petals = [];
  for (let i = 0; i < 6; i += 1) {
    petals.push(s('path', {
      d: 'M0 0 C 9 -6 9 -17 0 -26 C -9 -17 -9 -6 0 0Z', fill: i % 2 ? shade(color, 0.08) : color,
      stroke: shade(color, -0.25), 'stroke-width': 0.8, transform: `rotate(${i * 60 + 10})`,
    }));
    petals.push(s('path', { d: 'M0 -3 L0 -19', stroke: shade(color, -0.3), 'stroke-width': 0.9, 'stroke-linecap': 'round', transform: `rotate(${i * 60 + 10})` }));
  }
  const stamens = [];
  for (let i = 0; i < 5; i += 1) {
    const a = (i * 72 * Math.PI) / 180;
    stamens.push(s('path', { d: `M0 0 L${(Math.sin(a) * 9).toFixed(1)} ${(-Math.cos(a) * 9).toFixed(1)}`, stroke: '#9bb27f', 'stroke-width': 1.2 }));
    stamens.push(s('circle', { cx: (Math.sin(a) * 9.5).toFixed(1), cy: (-Math.cos(a) * 9.5).toFixed(1), r: 1.9, fill: '#d9792b' }));
  }
  return s('g', { transform: 'scale(.82)' }, ...petals, ...stamens, s('circle', { r: 2.4, fill: '#a8c08c' }));
}

function flowerGroup(kind, color) {
  if (kind === 'sunflower') return sunflower(color);
  if (kind === 'lily') return lily(color);
  return rose(color);
}

const leaf = (x, y, rot, scale = 1, fill = LEAF) =>
  s('path', {
    d: 'M0 0 C 10 -8 22 -8 30 0 C 22 8 10 8 0 0Z', fill,
    stroke: shade(fill, -0.25), 'stroke-width': 0.8,
    transform: `translate(${x} ${y}) rotate(${rot}) scale(${scale})`,
  });

/* ───────────── bouquet + single stem */
const WRAPS = { kraft: '#c9a679', parchment: '#efe2c6', blush: '#e8b4b8', burgundy: '#6b1426' };

/** Flower layout: phyllotaxis spiral so any count 2–12 looks full and organic. */
function layout(count) {
  const r = Math.max(12, 26 - count * 1.6);
  const step = r * 1.35;
  const pts = [];
  for (let i = 0; i < count; i += 1) {
    const rad = step * Math.sqrt(i);
    const ang = i * 2.399963;
    pts.push({ x: 100 + rad * Math.cos(ang) * 1.1, y: 74 + rad * Math.sin(ang) * 0.82, r });
  }
  return pts;
}

const MIX = ['rose', 'sunflower', 'lily'];

/**
 * @param {{flower:string,count:number,main:string,wrap:string,charm?:boolean,charmColor?:string,label?:string}} o
 */
export function bouquetSVG({ flower = 'rose', count = 7, main = '#b3162f', wrap = 'kraft', charm = false, label = 'Crochet bouquet' }) {
  const n = Math.max(1, Math.min(12, Math.round(count)));
  if (n === 1) return stemSVG({ flower: flower === 'mix' ? 'rose' : flower, main, label });

  const wrapHex = WRAPS[wrap] || WRAPS.kraft;
  const pts = layout(n);
  const kindFor = (i) => (flower === 'mix' ? MIX[i % 3] : flower);
  const colorFor = (i) => {
    const k = kindFor(i);
    if (flower !== 'mix') return main;
    return k === 'rose' ? main : k === 'sunflower' ? '#f2b632' : '#ee9eac';
  };

  const svg = s('svg', { viewBox: VB, role: 'img', 'aria-label': label, class: 'art-svg' });
  // leaves peeking from the wrap
  svg.append(leaf(98, 112, -150, 1.2), leaf(102, 112, -30, 1.2), leaf(100, 108, -90, 1.1, shade(LEAF, 0.1)));
  // wrap back sheet
  svg.append(s('path', { d: 'M48 112 L152 112 L114 208 L86 208Z', fill: shade(wrapHex, -0.12) }));
  // stems
  const stems = s('g', { stroke: LEAF, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' });
  pts.forEach((p) => stems.append(s('path', { d: `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q ${((p.x + 100) / 2).toFixed(1)} ${((p.y + 140) / 2).toFixed(1)} 100 150` })));
  svg.append(stems);
  // flowers back→front
  for (let i = n - 1; i >= 0; i -= 1) {
    const p = pts[i];
    const g = flowerGroup(kindFor(i), colorFor(i));
    g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(p.r / 20).toFixed(3)}) rotate(${(i * 37) % 360})`);
    svg.append(g);
  }
  // wrap front fold
  svg.append(
    s('path', { d: 'M48 112 L100 134 L152 112 L114 208 L86 208Z', fill: wrapHex, stroke: shade(wrapHex, -0.25), 'stroke-width': 1 }),
    s('path', { d: 'M100 134 L100 205', stroke: shade(wrapHex, -0.2), 'stroke-width': 1, 'stroke-dasharray': '3 4' }),
    s('path', { d: 'M60 118 L100 135 L140 118', ...STITCH, stroke: 'rgba(255,255,255,.5)' }),
  );
  // ribbon bow
  const ribbon = wrap === 'burgundy' ? '#e8b4b8' : '#8f1c30';
  svg.append(
    s('path', { d: 'M100 168 C 84 154 74 170 86 176 C 92 179 98 174 100 168Z', fill: ribbon }),
    s('path', { d: 'M100 168 C 116 154 126 170 114 176 C 108 179 102 174 100 168Z', fill: ribbon }),
    s('path', { d: 'M100 170 L90 196 M100 170 L111 195', stroke: ribbon, 'stroke-width': 4, 'stroke-linecap': 'round' }),
    s('circle', { cx: 100, cy: 169, r: 5, fill: shade(ribbon, -0.2) }),
  );
  if (charm) {
    svg.append(
      s('path', { d: 'M101 172 Q 120 178 126 190', stroke: '#8f1c30', 'stroke-width': 1.4, fill: 'none' }),
      s('path', { d: 'M126 202 C 112 192 118 184 126 190 C 134 184 140 192 126 202Z', fill: '#d1233b', stroke: '#8f1c30', 'stroke-width': 0.8 }),
    );
  }
  return svg;
}

export function stemSVG({ flower = 'rose', main = '#b3162f', label = 'Single crochet stem' }) {
  const svg = s('svg', { viewBox: VB, role: 'img', 'aria-label': label, class: 'art-svg' });
  svg.append(
    s('path', { d: 'M100 98 C 96 140 106 180 100 214', stroke: LEAF, 'stroke-width': 5.5, fill: 'none', 'stroke-linecap': 'round' }),
    leaf(100, 160, -145, 1.15), leaf(101, 138, -35, 1.05, shade(LEAF, 0.08)),
  );
  const g = flowerGroup(flower, main);
  g.setAttribute('transform', 'translate(100 74) scale(2)');
  svg.append(g);
  return svg;
}

/* ───────────── keychain */
function keychainSVG({ variant, main, accent }) {
  const svg = s('svg', { viewBox: VB, role: 'img', 'aria-label': `${variant} crochet keychain`, class: 'art-svg' });
  const metal = { fill: 'none', stroke: '#8c8488', 'stroke-width': 2.6 };
  svg.append(
    s('circle', { cx: 100, cy: 26, r: 14, ...metal }),
    s('ellipse', { cx: 100, cy: 50, rx: 5, ry: 8, ...metal }),
    s('ellipse', { cx: 100, cy: 64, rx: 5, ry: 8, ...metal }),
  );
  const body = s('g', {});
  if (variant === 'cherry') {
    body.append(
      s('path', { d: 'M100 76 Q 90 104 78 126', stroke: LEAF, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }),
      s('path', { d: 'M100 76 Q 112 104 126 128', stroke: LEAF, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }),
      s('path', { d: 'M100 76 q 20 -14 38 -2 q -14 18 -38 2z', fill: accent, stroke: shade(accent, -0.3), 'stroke-width': 1 }),
      s('circle', { cx: 78, cy: 146, r: 28, fill: main }), s('circle', { cx: 126, cy: 150, r: 28, fill: shade(main, -0.12) }),
      stitchCircle(78, 146, 23), stitchCircle(126, 150, 23),
      s('ellipse', { cx: 68, cy: 134, rx: 6, ry: 4, fill: 'rgba(255,255,255,.45)', transform: 'rotate(-30 68 134)' }),
      s('ellipse', { cx: 116, cy: 138, rx: 6, ry: 4, fill: 'rgba(255,255,255,.4)', transform: 'rotate(-30 116 138)' }),
    );
  } else if (variant === 'mushroom') {
    body.append(
      s('path', { d: 'M80 126 L120 126 L116 176 Q 100 186 84 176Z', fill: accent, stroke: shade(accent, -0.2), 'stroke-width': 1 }),
      s('path', { d: 'M44 128 C 44 70 156 70 156 128 Z', fill: main }),
      stitchPath('M54 124 C 56 82 144 82 146 124'),
      s('circle', { cx: 78, cy: 100, r: 8, fill: accent }), s('circle', { cx: 112, cy: 92, r: 6, fill: accent }),
      s('circle', { cx: 130, cy: 112, r: 7, fill: accent }), s('circle', { cx: 100, cy: 114, r: 4.5, fill: accent }),
      s('circle', { cx: 91, cy: 148, r: 3, fill: INK }), s('circle', { cx: 109, cy: 148, r: 3, fill: INK }),
      s('path', { d: 'M92 160 Q 101 166 111 157', stroke: INK, 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }),
      s('ellipse', { cx: 86, cy: 157, rx: 4, ry: 2.4, fill: 'rgba(231,154,165,.7)' }), s('ellipse', { cx: 117, cy: 154, rx: 4, ry: 2.4, fill: 'rgba(231,154,165,.7)' }),
    );
  } else if (variant === 'berry') {
    const d = 'M100 82 C 152 78 162 126 100 186 C 38 126 48 78 100 82Z';
    body.append(
      s('path', { d, fill: main }),
      s('path', { d, ...STITCH, transform: 'translate(10 9) scale(.9)' }),
      leaf(100, 84, -150, 0.9, accent), leaf(100, 84, -30, 0.9, accent), leaf(100, 84, -90, 0.7, shade(accent, 0.1)),
    );
    [[80, 112], [104, 106], [124, 120], [90, 136], [114, 142], [100, 160], [76, 130], [128, 140]].forEach(([x, y]) =>
      body.append(s('ellipse', { cx: x, cy: y, rx: 2.2, ry: 3.2, fill: '#f6e2b4' })));
    body.append(s('path', { d: 'M92 126 Q 100 132 110 124', stroke: INK, 'stroke-width': 0, fill: 'none' }));
  } else {
    // cat
    const fur = main;
    body.append(
      s('path', { d: 'M62 118 L60 76 L94 100Z', fill: fur, stroke: shade(fur, -0.2), 'stroke-width': 1 }),
      s('path', { d: 'M138 118 L140 76 L106 100Z', fill: fur, stroke: shade(fur, -0.2), 'stroke-width': 1 }),
      s('path', { d: 'M67 108 L66 88 L84 100Z', fill: accent }), s('path', { d: 'M133 108 L134 88 L116 100Z', fill: accent }),
      s('circle', { cx: 100, cy: 140, r: 46, fill: fur, stroke: shade(fur, -0.2), 'stroke-width': 1 }),
      stitchCircle(100, 140, 41),
      s('ellipse', { cx: 80, cy: 138, rx: 10, ry: 9, fill: '#fff' }), s('ellipse', { cx: 120, cy: 138, rx: 10, ry: 9, fill: '#fff' }),
      s('circle', { cx: 83, cy: 142, r: 4.5, fill: INK }), s('circle', { cx: 117, cy: 142, r: 4.5, fill: INK }),
      // heavy eyelids = judgement
      s('path', { d: 'M69 138 A 11 10 0 0 1 91 138Z', fill: shade(fur, -0.18), stroke: INK, 'stroke-width': 1.6 }),
      s('path', { d: 'M109 138 A 11 10 0 0 1 131 138Z', fill: shade(fur, -0.18), stroke: INK, 'stroke-width': 1.6 }),
      s('path', { d: 'M95 152 L105 152 L100 158Z', fill: accent }),
      s('path', { d: 'M100 158 L100 162 M93 165 Q 100 163 100 162 Q 100 163 107 165', stroke: INK, 'stroke-width': 1.5, fill: 'none', 'stroke-linecap': 'round' }),
      s('path', { d: 'M62 152 L82 156 M62 162 L82 160 M138 152 L118 156 M138 162 L118 160', stroke: shade(fur, -0.4), 'stroke-width': 1.2, 'stroke-linecap': 'round' }),
    );
  }
  svg.append(body);
  return svg;
}

/* ───────────── bags */
function bagSVG({ variant, main, accent }) {
  const svg = s('svg', { viewBox: VB, role: 'img', 'aria-label': `${variant} crochet bag`, class: 'art-svg' });
  const dark = shade(main, -0.3);
  if (variant === 'shoulder') {
    svg.append(
      s('path', { d: 'M64 104 C 24 14 176 14 136 104', stroke: dark, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }),
      s('path', { d: 'M44 100 H156 L148 182 Q 100 204 52 182Z', fill: main }),
      s('path', { d: 'M44 100 H156 L150 132 Q 100 156 50 132Z', fill: shade(main, -0.15), stroke: dark, 'stroke-width': 1 }),
      stitchPath('M56 112 H144', {}), stitchPath('M60 160 H140'), stitchPath('M62 172 Q 100 188 138 172'),
      s('circle', { cx: 100, cy: 142, r: 8, fill: accent, stroke: shade(accent, -0.3), 'stroke-width': 1 }),
      s('circle', { cx: 100, cy: 142, r: 4, ...STITCH, stroke: 'rgba(0,0,0,.3)' }),
    );
    return svg;
  }
  svg.append(
    s('path', { d: 'M72 92 C 70 30 130 30 128 92', stroke: dark, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }),
    s('path', { d: 'M62 92 C 62 44 138 44 138 92', stroke: shade(dark, -0.1), 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', opacity: 0.8 }),
  );
  if (variant === 'tote') {
    svg.append(s('rect', { x: 42, y: 90, width: 116, height: 106, rx: 10, fill: main }));
    for (let r = 0; r < 3; r += 1) {
      for (let c2 = 0; c2 < 3; c2 += 1) {
        const x = 46 + c2 * 36;
        const y = 94 + r * 34;
        const alt = (r + c2) % 2 === 0;
        svg.append(
          s('rect', { x, y, width: 34, height: 32, rx: 4, fill: alt ? shade(main, 0.14) : shade(accent, -0.05) }),
          s('rect', { x: x + 6, y: y + 6, width: 22, height: 20, rx: 3, fill: alt ? accent : main }),
          s('rect', { x: x + 2, y: y + 2, width: 30, height: 28, rx: 3, ...STITCH, stroke: 'rgba(255,255,255,.55)' }),
        );
      }
    }
  } else if (variant === 'mesh') {
    svg.append(s('path', { d: 'M46 90 H154 L146 194 Q 100 206 54 194Z', fill: shade(main, 0.35), opacity: 0.35 }));
    const g = s('g', { stroke: main, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' });
    for (let i = 0; i < 7; i += 1) {
      g.append(s('path', { d: `M${50 + i * 16} 92 Q ${54 + i * 15} 150 ${58 + i * 14} 198` }));
    }
    for (let j = 0; j < 7; j += 1) {
      g.append(s('path', { d: `M46 ${96 + j * 15} Q 100 ${104 + j * 15} 154 ${96 + j * 15}` }));
    }
    svg.append(g, s('path', { d: 'M46 90 H154', stroke: dark, 'stroke-width': 5, 'stroke-linecap': 'round' }));
    // fruit peeking
    svg.append(s('circle', { cx: 80, cy: 150, r: 14, fill: '#e59b3e', opacity: 0.85 }), s('circle', { cx: 118, cy: 160, r: 12, fill: '#b3162f', opacity: 0.8 }));
    svg.append(g.cloneNode(true));
  } else {
    svg.append(s('rect', { x: 42, y: 90, width: 116, height: 106, rx: 10, fill: main }));
    for (let i = 0; i < 6; i += 1) svg.append(stitchPath(`M50 ${104 + i * 16} H150`, { stroke: 'rgba(122,26,45,.35)' }));
    const sf = sunflower(accent);
    sf.setAttribute('transform', 'translate(100 146) scale(2.1)');
    svg.append(sf);
  }
  return svg;
}

/* ───────────── amigurumi */
function amigurumiSVG({ variant, main, accent }) {
  const svg = s('svg', { viewBox: VB, role: 'img', 'aria-label': `${variant} amigurumi`, class: 'art-svg' });
  const edge = shade(main, -0.25);
  const cheek = (x, y) => s('ellipse', { cx: x, cy: y, rx: 7, ry: 4.5, fill: 'rgba(231,154,165,.75)' });
  if (variant === 'frog') {
    svg.append(
      s('ellipse', { cx: 100, cy: 164, rx: 58, ry: 46, fill: shade(main, -0.08), stroke: edge, 'stroke-width': 1 }),
      s('ellipse', { cx: 56, cy: 196, rx: 20, ry: 9, fill: shade(main, -0.14) }), s('ellipse', { cx: 144, cy: 196, rx: 20, ry: 9, fill: shade(main, -0.14) }),
      s('ellipse', { cx: 100, cy: 176, rx: 34, ry: 28, fill: shade(main, 0.38) }),
      s('ellipse', { cx: 100, cy: 124, rx: 60, ry: 40, fill: main, stroke: edge, 'stroke-width': 1 }),
      s('circle', { cx: 64, cy: 88, r: 22, fill: main, stroke: edge, 'stroke-width': 1 }), s('circle', { cx: 136, cy: 88, r: 22, fill: main, stroke: edge, 'stroke-width': 1 }),
      s('circle', { cx: 64, cy: 90, r: 15, fill: '#fff' }), s('circle', { cx: 136, cy: 90, r: 15, fill: '#fff' }),
      s('circle', { cx: 67, cy: 94, r: 7, fill: INK }), s('circle', { cx: 133, cy: 94, r: 7, fill: INK }),
      s('path', { d: 'M48 91 A 16 15 0 0 1 80 91Z', fill: shade(main, -0.12), stroke: INK, 'stroke-width': 1.6 }),
      s('path', { d: 'M120 85 A 16 15 0 0 1 152 85Z', fill: shade(main, -0.12), stroke: INK, 'stroke-width': 1.6 }),
      s('path', { d: 'M120 70 L148 62', stroke: INK, 'stroke-width': 2.4, 'stroke-linecap': 'round' }), // raised brow
      cheek(58, 128), cheek(142, 128),
      s('path', { d: 'M70 136 Q 100 152 134 128', stroke: INK, 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' }),
      stitchPath('M50 130 Q 100 168 150 130'),
    );
    return svg;
  }
  if (variant === 'bear') {
    svg.append(
      s('ellipse', { cx: 100, cy: 184, rx: 44, ry: 32, fill: shade(main, -0.06), stroke: edge, 'stroke-width': 1 }),
      s('path', { d: 'M100 198 C 80 184 86 172 100 180 C 114 172 120 184 100 198Z', fill: accent }),
      s('circle', { cx: 60, cy: 86, r: 18, fill: main, stroke: edge, 'stroke-width': 1 }), s('circle', { cx: 140, cy: 86, r: 18, fill: main, stroke: edge, 'stroke-width': 1 }),
      s('circle', { cx: 60, cy: 87, r: 9, fill: shade(main, 0.35) }), s('circle', { cx: 140, cy: 87, r: 9, fill: shade(main, 0.35) }),
      s('circle', { cx: 100, cy: 120, r: 50, fill: main, stroke: edge, 'stroke-width': 1 }), stitchCircle(100, 120, 45),
      s('ellipse', { cx: 100, cy: 136, rx: 22, ry: 17, fill: shade(main, 0.4) }),
      s('ellipse', { cx: 100, cy: 130, rx: 8, ry: 5.5, fill: INK }),
      s('circle', { cx: 80, cy: 112, r: 4.5, fill: INK }), s('circle', { cx: 120, cy: 112, r: 4.5, fill: INK }),
      s('path', { d: 'M93 143 Q 100 148 107 143', stroke: INK, 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }),
      cheek(70, 128), cheek(130, 128),
    );
    const q = s('g', { transform: 'translate(150 44) rotate(10)' },
      s('rect', { x: -20, y: -16, width: 40, height: 28, rx: 12, fill: '#fbf4e4', stroke: INK, 'stroke-width': 1.6 }),
      s('path', { d: 'M-6 12 L-12 24 L4 12Z', fill: '#fbf4e4', stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
      s('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: INK, 'font-family': 'Georgia, serif', text: 'you?' }),
    );
    q.querySelector('text').setAttribute('font-size', '14');
    svg.append(q);
    return svg;
  }
  // bunny
  svg.append(
    s('ellipse', { cx: 76, cy: 54, rx: 15, ry: 38, fill: main, stroke: edge, 'stroke-width': 1, transform: 'rotate(-10 76 54)' }),
    s('ellipse', { cx: 76, cy: 56, rx: 7, ry: 28, fill: accent, opacity: 0.8, transform: 'rotate(-10 76 56)' }),
    s('ellipse', { cx: 126, cy: 60, rx: 15, ry: 36, fill: main, stroke: edge, 'stroke-width': 1, transform: 'rotate(14 126 60)' }),
    s('ellipse', { cx: 126, cy: 62, rx: 7, ry: 26, fill: accent, opacity: 0.8, transform: 'rotate(14 126 62)' }),
    s('ellipse', { cx: 100, cy: 182, rx: 42, ry: 34, fill: shade(main, -0.05), stroke: edge, 'stroke-width': 1 }),
    s('circle', { cx: 100, cy: 124, r: 48, fill: main, stroke: edge, 'stroke-width': 1 }), stitchCircle(100, 124, 43),
    s('circle', { cx: 82, cy: 122, r: 4.6, fill: INK }), s('circle', { cx: 118, cy: 122, r: 4.6, fill: INK }),
    s('path', { d: 'M72 111 L92 116 M128 111 L108 116', stroke: INK, 'stroke-width': 2.6, 'stroke-linecap': 'round' }), // grumpy brows
    s('path', { d: 'M94 134 L106 134 L100 140Z', fill: accent }),
    s('path', { d: 'M92 146 Q 100 142 108 146', stroke: INK, 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }),
    cheek(70, 138), cheek(130, 138),
  );
  return svg;
}

/* ───────────── spiderweb warmer */
function webSVG({ variant, main, accent }) {
  const svg = s('svg', { viewBox: VB, role: 'img', 'aria-label': `${variant} spiderweb warmer`, class: 'art-svg' });
  const cx = 100;
  const cy = 108;
  const R = 84;
  const spokes = 10;
  const pt = (rad, i, off = 0) => {
    const a = ((i + off) / spokes) * Math.PI * 2 - Math.PI / 2;
    return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
  };
  const g = s('g', { stroke: main, 'stroke-width': 3.2, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  for (let i = 0; i < spokes; i += 1) {
    const [x, y] = pt(R, i);
    g.append(s('path', { d: `M${cx} ${cy} L${x.toFixed(1)} ${y.toFixed(1)}` }));
  }
  [18, 36, 54, 72, 88].forEach((rad) => {
    let d = '';
    for (let i = 0; i < spokes; i += 1) {
      const [x1, y1] = pt(rad, i);
      const [x2, y2] = pt(rad, i + 1);
      const [mx, my] = pt(rad * 0.86, i, 0.5);
      d += `${i === 0 ? `M${x1.toFixed(1)} ${y1.toFixed(1)}` : ''} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }
    g.append(s('path', { d }));
  });
  svg.append(
    s('path', { d: `M${cx} 0 L${cx} ${cy - R}`, stroke: main, 'stroke-width': 2, opacity: 0.6 }),
    g,
    s('circle', { cx, cy, r: 4, fill: main }),
  );
  // dangling spider
  const sx = 158;
  svg.append(
    s('path', { d: `M${sx} 150 L${sx} 188`, stroke: accent, 'stroke-width': 1.6 }),
    s('g', { transform: `translate(${sx} 198)` },
      s('path', { d: 'M-4 -2 L-14 -9 M-5 1 L-16 2 M-4 4 L-14 11 M4 -2 L14 -9 M5 1 L16 2 M4 4 L14 11', stroke: accent, 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
      s('ellipse', { rx: 7, ry: 8, fill: accent }), s('circle', { cy: -8, r: 4.5, fill: accent }),
      s('circle', { cx: -1.8, cy: -9, r: 1, fill: '#fff' }), s('circle', { cx: 1.8, cy: -9, r: 1, fill: '#fff' }),
    ),
  );
  return svg;
}

/* ───────────── public API */
export function artFor(art, mainOverride, label) {
  const a = { ...art, ...(mainOverride ? { main: mainOverride } : {}) };
  switch (a.type) {
    case 'keychain': return keychainSVG(a);
    case 'bag': return bagSVG(a);
    case 'bouquet': return bouquetSVG({ ...a, label });
    case 'stem': return stemSVG({ ...a, label });
    case 'amigurumi': return amigurumiSVG(a);
    case 'web': return webSVG(a);
    default: return s('svg', { viewBox: VB });
  }
}

/** Returns a DOM node: <img> if a safe photo is configured, otherwise the SVG art. */
export function renderProductArt(product, mainOverride) {
  const photo = safeImagePath(product.image);
  if (photo) {
    return h('img', { src: photo, alt: product.name, loading: 'lazy', decoding: 'async', class: 'art-photo' });
  }
  const svg = artFor(product.art, mainOverride, product.name);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', product.name);
  return svg;
}
