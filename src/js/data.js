/**
 * data.js — ALL site content lives here as plain, static data.
 *
 * ▸ To use real photography later: add `image: "assets/your-photo.webp"` to a
 *   product (same-origin relative path; see safeImagePath). The illustrated
 *   art is used whenever `image` is missing.
 *   If you ever host images elsewhere, also widen `img-src` in the CSP meta tag.
 * ▸ Prices are indicative (₹) and are confirmed in the DM.
 * ▸ PLACEHOLDER content (clearly marked below): reviews, pop-up chapters.
 *   Replace them with real ones before launch.
 */

export const BRAND = Object.freeze({
  name: 'Maalkin_s',
  handle: '@maalkin_s',
  instagram: 'https://www.instagram.com/maalkin_s/', // https only
  currency: '₹',
});

export const CATEGORIES = [
  { id: 'all', label: 'Everything' },
  { id: 'keychains', label: 'Keychains' },
  { id: 'bags', label: 'Totes & Shoulder Bags' },
  { id: 'bouquets', label: 'Everlasting Bouquets' },
  { id: 'amigurumi', label: 'Amigurumi & Characters' },
  { id: 'warmers', label: 'Spiderweb Warmers' },
];

export const BOUQUET_SUBS = [
  { id: 'all', label: 'All blooms' },
  { id: 'roses', label: 'Roses' },
  { id: 'sunflowers', label: 'Sunflowers' },
  { id: 'lilies', label: 'Lilies' },
  { id: 'single', label: 'Single stems' },
];

const c = (name, hex) => ({ name, hex });

/**
 * art: { type, variant, main, accent } drives the illustrated placeholder.
 * colors: selectable yarn colours (the first one is the default).
 */
export const PRODUCTS = [
  // ───────── Keychains
  {
    id: 'kc-cherry', name: 'Cherry Gossip Keychain', category: 'keychains',
    tagline: 'Two cherries. Zero chill.', badge: 'Bestie pick', price: 249,
    desc: 'A pair of plump crochet cherries with a leafy top, finished on a sturdy metal clasp. Tiny, loud, and guaranteed to be noticed on your bag.',
    tags: ['cherry', 'fruit', 'keychain', 'bag charm'],
    details: { Size: '≈ 8 cm tall', Material: 'Cotton yarn + polyfill', Made: '2–3 days' },
    colors: [c('Crimson', '#b3162f'), c('Blush', '#e79aa5'), c('Burgundy', '#6e1226')],
    art: { type: 'keychain', variant: 'cherry', main: '#b3162f', accent: '#5f8a4c', bg: '#f4dccd' },
  },
  {
    id: 'kc-mushroom', name: 'Tiny Mushroom Menace', category: 'keychains',
    tagline: 'Cottagecore with a smirk.', badge: '', price: 229,
    desc: 'A spotted little mushroom with a suspiciously smug face. Soft, squishy, and thoroughly judgmental about your keys.',
    tags: ['mushroom', 'cottagecore', 'keychain'],
    details: { Size: '≈ 7 cm tall', Material: 'Cotton yarn + polyfill', Made: '2–3 days' },
    colors: [c('Red cap', '#c1272d'), c('Sage cap', '#8fa87c'), c('Blush cap', '#e79aa5')],
    art: { type: 'keychain', variant: 'mushroom', main: '#c1272d', accent: '#f6ead2', bg: '#dfe6cf' },
  },
  {
    id: 'kc-berry', name: 'Sassy Strawberry', category: 'keychains',
    tagline: 'Sweet. Allegedly.', badge: 'Limited', price: 239,
    desc: 'Bumpy-textured berry with embroidered seeds and a leafy crown. Looks sweet, behaves sarcastic.',
    tags: ['strawberry', 'fruit', 'keychain'],
    details: { Size: '≈ 7 cm tall', Material: 'Cotton yarn + polyfill', Made: '2–3 days' },
    colors: [c('Strawberry', '#d1233b'), c('Blush', '#ef9fae'), c('Cream', '#f1e2c1')],
    art: { type: 'keychain', variant: 'berry', main: '#d1233b', accent: '#5f8a4c', bg: '#f1d9d6' },
  },
  {
    id: 'kc-cat', name: 'Mini Cat Judging You', category: 'keychains',
    tagline: 'Half-lidded. Fully unimpressed.', badge: 'Bestie pick', price: 279,
    desc: 'A tiny crochet cat with the most unimpressed eyes. Pick your fur colour; the attitude comes standard.',
    tags: ['cat', 'animal', 'keychain', 'amigurumi'],
    details: { Size: '≈ 8 cm', Material: 'Cotton yarn + safety eyes', Made: '3 days' },
    colors: [c('Cream', '#efe0bf'), c('Burgundy', '#7a1a2d'), c('Ginger', '#d9904a'), c('Charcoal', '#4a4045')],
    art: { type: 'keychain', variant: 'cat', main: '#efe0bf', accent: '#e79aa5', bg: '#e8cfc4' },
  },

  // ───────── Bags
  {
    id: 'bag-granny', name: 'Granny Square Tote', category: 'bags',
    tagline: 'Your nani would approve. Mostly.', badge: 'Bestie pick', price: 1499,
    desc: 'A roomy tote made from joined granny squares with sturdy double handles. Carries groceries, books, and your emotional baggage.',
    tags: ['tote', 'granny square', 'bag'],
    details: { Size: '≈ 35 × 33 cm', Material: 'Cotton yarn, cotton lining on request', Made: '7–10 days' },
    colors: [c('Burgundy', '#7a1a2d'), c('Sage', '#8fa87c'), c('Cream', '#efe0bf')],
    art: { type: 'bag', variant: 'tote', main: '#7a1a2d', accent: '#e8b4b8', bg: '#ecd8bd' },
  },
  {
    id: 'bag-slouch', name: 'Burgundy Slouch Shoulder Bag', category: 'bags',
    tagline: 'Main character shoulder energy.', badge: '', price: 1299,
    desc: 'A softly structured shoulder bag with a flap and button closure. Deep, wine-dark yarn that goes with everything including bad decisions.',
    tags: ['shoulder bag', 'bag', 'burgundy'],
    details: { Size: '≈ 26 × 22 cm', Material: 'Cotton blend yarn', Made: '7–10 days' },
    colors: [c('Burgundy', '#6e1226'), c('Blush', '#e79aa5'), c('Cream', '#efe0bf')],
    art: { type: 'bag', variant: 'shoulder', main: '#6e1226', accent: '#d6a35a', bg: '#f0dccb' },
  },
  {
    id: 'bag-mesh', name: 'Market Day Mesh Tote', category: 'bags',
    tagline: 'Holds melons. Opinions. Both.', badge: '', price: 999,
    desc: 'A stretchy open-weave market bag that folds into nothing. Light on the shoulder, strong enough for the weekly haul.',
    tags: ['tote', 'mesh', 'market', 'bag'],
    details: { Size: 'Stretches to ≈ 40 cm', Material: 'Cotton cord', Made: '5–7 days' },
    colors: [c('Sage', '#8fa87c'), c('Natural', '#d9c29a'), c('Blush', '#e79aa5')],
    art: { type: 'bag', variant: 'mesh', main: '#7f9a6c', accent: '#f6ead2', bg: '#efe2c6' },
  },
  {
    id: 'bag-sun', name: 'Sunflower Patch Bag', category: 'bags',
    tagline: 'Sunshine you can carry.', badge: 'Limited', price: 1599,
    desc: 'A sturdy tote with a big crochet sunflower patch on the front. Cheerful on the outside, mildly sarcastic inside.',
    tags: ['tote', 'sunflower', 'bag'],
    details: { Size: '≈ 34 × 32 cm', Material: 'Cotton yarn', Made: '8–10 days' },
    colors: [c('Cream', '#efe0bf'), c('Burgundy', '#7a1a2d'), c('Sage', '#8fa87c')],
    art: { type: 'bag', variant: 'sunflower', main: '#efe0bf', accent: '#f2b632', bg: '#dfe6cf' },
  },

  // ───────── Everlasting bouquets
  {
    id: 'fl-rose', name: 'Everlasting Rose Bouquet', category: 'bouquets', sub: 'roses',
    tagline: 'Never wilts. Unlike your ex.', badge: 'Bestie pick', price: 999,
    desc: 'Seven hand-crocheted roses wrapped in kraft paper with a satin ribbon. No watering, no wilting, no excuses.',
    tags: ['rose', 'bouquet', 'flowers', 'gift'],
    details: { Stems: '7 roses', Wrap: 'Kraft + ribbon', Made: '4–6 days' },
    colors: [c('Crimson', '#b3162f'), c('Blush', '#e79aa5'), c('Cream', '#f1e2c1'), c('Burgundy', '#6e1226')],
    art: { type: 'bouquet', flower: 'rose', count: 7, wrap: 'kraft', main: '#b3162f', bg: '#f2dcd0' },
  },
  {
    id: 'fl-sun', name: 'Sunshine Sunflower Bunch', category: 'bouquets', sub: 'sunflowers',
    tagline: 'Optimism, but make it permanent.', badge: '', price: 899,
    desc: 'Five bold sunflowers with textured centres and soft sage leaves. Brightens a desk, a shelf, or a bad week.',
    tags: ['sunflower', 'bouquet', 'flowers', 'gift'],
    details: { Stems: '5 sunflowers', Wrap: 'Kraft + twine', Made: '4–6 days' },
    colors: [c('Sunny', '#f2b632'), c('Honey', '#e49a2b'), c('Cream', '#f1e2c1')],
    art: { type: 'bouquet', flower: 'sunflower', count: 5, wrap: 'kraft', main: '#f2b632', bg: '#f7e8c4' },
  },
  {
    id: 'fl-lily', name: 'Lily Drama Bouquet', category: 'bouquets', sub: 'lilies',
    tagline: 'Elegant. Dramatic. Dust-free.', badge: 'Limited', price: 1099,
    desc: 'Six crocheted lilies with delicate stamens in a blush wrap. All the drama, none of the pollen stains.',
    tags: ['lily', 'bouquet', 'flowers', 'gift'],
    details: { Stems: '6 lilies', Wrap: 'Blush paper + ribbon', Made: '5–7 days' },
    colors: [c('Blush', '#ee9eac'), c('Cream', '#f3e6c8'), c('Lavender', '#b9a1d6')],
    art: { type: 'bouquet', flower: 'lily', count: 6, wrap: 'blush', main: '#ee9eac', bg: '#ecdfd9' },
  },
  {
    id: 'fl-rose1', name: 'Single Rose Stem', category: 'bouquets', sub: 'single',
    tagline: 'Low effort? No. Low drama? Yes.', badge: '', price: 199,
    desc: 'One perfect crochet rose on a wired stem with leaves. For the minimalist romantic or the one who forgot an anniversary.',
    tags: ['rose', 'single stem', 'flowers', 'gift'],
    details: { Stems: '1 rose', Length: '≈ 30 cm', Made: '1–2 days' },
    colors: [c('Crimson', '#b3162f'), c('Blush', '#e79aa5'), c('Cream', '#f1e2c1'), c('Burgundy', '#6e1226')],
    art: { type: 'stem', flower: 'rose', main: '#b3162f', bg: '#f2dcd0' },
  },
  {
    id: 'fl-sun1', name: 'Single Sunflower Stem', category: 'bouquets', sub: 'single',
    tagline: 'One sunflower. Entire mood.', badge: '', price: 179,
    desc: 'A single chunky sunflower on a leafy wired stem. Pop it in a jar and call it decor.',
    tags: ['sunflower', 'single stem', 'flowers', 'gift'],
    details: { Stems: '1 sunflower', Length: '≈ 30 cm', Made: '1–2 days' },
    colors: [c('Sunny', '#f2b632'), c('Honey', '#e49a2b')],
    art: { type: 'stem', flower: 'sunflower', main: '#f2b632', bg: '#f7e8c4' },
  },

  // ───────── Amigurumi
  {
    id: 'am-bunny', name: 'Grumpy Bunny', category: 'amigurumi',
    tagline: 'Did not ask for your opinion.', badge: 'Bestie pick', price: 799,
    desc: 'A floppy-eared amigurumi bunny with an unimpressed brow. Surprisingly good company on bad days.',
    tags: ['bunny', 'rabbit', 'amigurumi', 'plush', 'character'],
    details: { Size: '≈ 18 cm', Material: 'Cotton yarn + safety eyes', Made: '5–7 days' },
    colors: [c('Cream', '#f1e2c1'), c('Blush', '#ecaab5'), c('Grey', '#b9b2b5')],
    art: { type: 'amigurumi', variant: 'bunny', main: '#f1e2c1', accent: '#e79aa5', bg: '#e6d2cb' },
  },
  {
    id: 'am-frog', name: 'Frog With Opinions', category: 'amigurumi',
    tagline: 'Ribbit. Whatever.', badge: '', price: 749,
    desc: 'A squishy frog with one raised eyebrow and a lopsided smirk. Perfect for desks, shelves, and mild passive aggression.',
    tags: ['frog', 'amigurumi', 'plush', 'character'],
    details: { Size: '≈ 16 cm', Material: 'Cotton yarn + safety eyes', Made: '5–7 days' },
    colors: [c('Moss', '#7a9a5e'), c('Sage', '#a3b88f'), c('Mint', '#b6d6b8')],
    art: { type: 'amigurumi', variant: 'frog', main: '#7a9a5e', accent: '#e79aa5', bg: '#efe2c6' },
  },
  {
    id: 'am-custom', name: 'Custom Character Pal', category: 'amigurumi',
    tagline: 'Send a doodle. We’ll add the sarcasm.', badge: 'Made to order', price: 1499,
    desc: 'Your pet, your OC, your inside joke — turned into a crochet character. Share references in the DM and we’ll plan it together.',
    tags: ['custom', 'character', 'amigurumi', 'pet', 'made to order'],
    details: { Size: '≈ 15–20 cm', Material: 'Cotton yarn', Made: '10–14 days' },
    colors: [c('Caramel', '#c58f5a'), c('Cream', '#f1e2c1'), c('Burgundy', '#7a1a2d')],
    art: { type: 'amigurumi', variant: 'bear', main: '#c58f5a', accent: '#b3162f', bg: '#ead9c2' },
  },

  // ───────── Spiderweb warmers
  {
    id: 'wb-classic', name: 'Spiderweb Warmer — Classic', category: 'warmers',
    tagline: 'Cozy, but make it creepy.', badge: 'Bestie pick', price: 699,
    desc: 'A lacy open-web crochet warmer with a tiny dangling spider. Spooky-cute and soft. Size and fit details are confirmed in the DM.',
    tags: ['spiderweb', 'web', 'warmer', 'spooky', 'halloween'],
    details: { Pattern: 'Open web stitch', Material: 'Soft acrylic-cotton', Made: '4–6 days' },
    colors: [c('Cream', '#f3e6c8'), c('Black', '#2a1f24'), c('Blush', '#ee9eac')],
    art: { type: 'web', variant: 'classic', main: '#f3e6c8', accent: '#2a1f24', bg: '#3d2530' },
  },
  {
    id: 'wb-blood', name: 'Spiderweb Warmer — Blood Moon', category: 'warmers',
    tagline: 'For the dramatically inclined.', badge: 'Limited', price: 749,
    desc: 'The same spidery lace in deep crimson yarn. Dark, rich, and ever so slightly theatrical.',
    tags: ['spiderweb', 'web', 'warmer', 'crimson', 'spooky'],
    details: { Pattern: 'Open web stitch', Material: 'Soft acrylic-cotton', Made: '4–6 days' },
    colors: [c('Crimson', '#b3162f'), c('Burgundy', '#6e1226'), c('Plum', '#6a3a5a')],
    art: { type: 'web', variant: 'blood', main: '#b3162f', accent: '#2a1f24', bg: '#f0dccb' },
  },
];

/* ─────────────────────────── Bouquet & Gift Vibe builder config */
export const BUILDER = {
  flowers: [
    { id: 'rose', label: 'Roses', perStem: 120, defaultColor: '#b3162f' },
    { id: 'sunflower', label: 'Sunflowers', perStem: 100, defaultColor: '#f2b632' },
    { id: 'lily', label: 'Lilies', perStem: 140, defaultColor: '#ee9eac' },
    { id: 'mix', label: 'Wild mix', perStem: 125, defaultColor: '#b3162f' },
  ],
  colors: [
    c('Crimson', '#b3162f'), c('Blush', '#ee9eac'), c('Cream', '#f3e6c8'),
    c('Sunny', '#f2b632'), c('Lavender', '#b9a1d6'), c('Burgundy', '#6e1226'),
  ],
  wraps: [
    { id: 'kraft', label: 'Kraft', fee: 0, hex: '#c9a679' },
    { id: 'parchment', label: 'Parchment', fee: 40, hex: '#efe2c6' },
    { id: 'blush', label: 'Blush', fee: 40, hex: '#e8b4b8' },
    { id: 'burgundy', label: 'Burgundy', fee: 60, hex: '#6b1426' },
  ],
  charmFee: 150,
  minStems: 1,
  maxStems: 12,
  vibes: [
    { id: 'sweet', label: 'Sweetheart', glow: '#f3b8c2', quip: 'Disgustingly cute. We approve.', tagHint: 'Thinking of you' },
    { id: 'dramatic', label: 'Dramatic', glow: '#c0334d', quip: 'Make an entrance. Leave a legacy.', tagHint: 'Gasp. Flowers.' },
    { id: 'sorry', label: 'Sorry I’m late', glow: '#d9b27a', quip: 'Blooms that apologise better than you do.', tagHint: 'My bad, truly' },
    { id: 'self', label: 'Self-love', glow: '#a9c49a', quip: 'Buy yourself the flowers. Rude not to.', tagHint: 'For me, by me' },
  ],
};

/* ─────────────────────────── How ordering works */
export const STEPS = [
  { n: '01', title: 'Browse & bag it', text: 'Scroll the shelf, pick your colours, and add pieces to your Inquiry Bag. Nothing is charged — it’s just a wish-list with attitude.' },
  { n: '02', title: 'Copy the summary', text: 'Open the bag, add your name and a note, then copy the tidy order summary the bag builds for you.' },
  { n: '03', title: 'DM @maalkin_s', text: 'Paste it into an Instagram DM. We confirm availability, final price, timing and any custom details with you.' },
  { n: '04', title: 'Stitched & sent', text: 'Everything is handmade after confirmation. Delivery or pickup gets sorted in the chat.' },
];

/* ─────────────────────────── Exhibition & pop-ups
 * PLACEHOLDER chapters — replace the text with real events + dates. */
export const POPUPS = [
  { status: 'past', badge: 'Chapter 01', title: 'The Yarn Bomb Debut', where: 'First pop-up table', when: 'Past edition',
    text: 'The first time the chaos left the screen: one table, too many keychains, and strangers petting amigurumi.',
    highlights: ['Cherry & mushroom keychains', 'Live “judging cat” tutorial'] },
  { status: 'past', badge: 'Chapter 02', title: 'Everlasting Bloom Bar', where: 'Craft-market stall', when: 'Past edition',
    text: 'A full wall of crochet roses, sunflowers and lilies. Visitors built bouquets by hand and left with flowers that will outlive the week.',
    highlights: ['Build-your-own bouquet bar', 'Single-stem grab & go'] },
  { status: 'past', badge: 'Chapter 03', title: 'Spiderweb Season Showcase', where: 'Seasonal exhibition', when: 'Past edition',
    text: 'A spooky-cute corner of spiderweb warmers, dangling spiders, and mood lighting at its most dramatic.',
    highlights: ['Spiderweb warmers debut', 'Custom character commissions'] },
  { status: 'next', badge: 'Up next', title: 'The Next Chapter', where: 'Announced on Instagram', when: 'Follow for dates',
    text: 'New pieces, new nonsense. Dates and locations drop in stories and posts first.',
    highlights: ['New collection preview', 'Pre-orders at the stall'] },
];

/* ─────────────────────────── Customer love
 * PLACEHOLDER testimonials — swap with real, permissioned DMs/reviews. */
export const REVIEWS = [
  { name: 'A.', item: 'Everlasting Rose Bouquet', quote: 'Got roses that will outlive my houseplants. Zero guilt, maximum compliments.' },
  { name: 'R.', item: 'Granny Square Tote', quote: 'Three strangers asked where I got it. I told them to DM. They did.' },
  { name: 'S.', item: 'Mini Cat Judging You', quote: 'It’s on my keys and it judges me every morning. 10/10, would be judged again.' },
  { name: 'M.', item: 'Custom Character Pal', quote: 'Sent a doodle of my dog. Received a tiny crochet version with the same suspicious stare.' },
  { name: 'T.', item: 'Spiderweb Warmer', quote: 'Spooky, soft, and somehow still cute. My whole friend group wants one now.' },
];

export const FAQS = [
  { q: 'How do I actually order?', a: 'Add pieces to the Inquiry Bag, copy the summary it builds, and paste it in a DM to @maalkin_s on Instagram. Everything is confirmed over chat — this site doesn’t take payments.' },
  { q: 'Are the prices final?', a: 'Prices on the site are indicative. Final price depends on colours, size, customisation and delivery, and is confirmed in the DM before anything is made.' },
  { q: 'How long does a piece take?', a: 'Each product lists a rough making time (anywhere from 1–2 days for a stem to 10–14 days for a custom character). Busy seasons can stretch this a little; we’ll tell you honestly in the chat.' },
  { q: 'Can I customise colours or request something custom?', a: 'Yes. Pick a colour in the quick view, use the bouquet builder, or just describe your idea in the notes. Custom characters work best with a reference doodle or photo shared in the DM.' },
  { q: 'Do the everlasting flowers really last?', a: 'They’re crocheted from yarn, so there’s nothing to wilt. Keep them away from damp, direct sun and curious pets and they’ll stay pretty for years.' },
  { q: 'How do I care for crochet pieces?', a: 'Spot clean with mild soap and cool water, reshape while damp, and air-dry flat. Avoid tumble-drying and heavy scrubbing.' },
  { q: 'Do you ship, or is it pickup only?', a: 'Delivery and pickup are arranged in the DM based on where you are. Ask before you order and we’ll work something out.' },
  { q: 'What happens with my data?', a: 'This site has no database or account system. Your Inquiry Bag and notes stay on your device — and only if you allow remembering. Read the Cookies page for the full list.' },
];

/* ─────────────────────────── Cookie page data */
export const STORAGE_ITEMS = [
  { key: 'maalkin.consent', type: 'localStorage', category: 'Essential', purpose: 'Remembers your cookie choice so the banner doesn’t nag you.', duration: 'Until you clear it' },
  { key: 'maalkin.bag', type: 'localStorage', category: 'Functional', purpose: 'Keeps your Inquiry Bag between visits. Only written if you allow remembering.', duration: 'Until you clear it' },
  { key: 'maalkin.notes', type: 'localStorage', category: 'Functional', purpose: 'Keeps the order notes you pin on this device. Only written if you allow remembering.', duration: 'Until you clear it' },
  { key: 'maalkin.intro', type: 'sessionStorage', category: 'Essential', purpose: 'Skips the opening curtain animation on repeat views in the same tab.', duration: 'Until the tab closes' },
];

export const NOTE_SEEDS = [
  { id: 'seed-1', name: 'Maalkin_s', text: 'Pin a note for your order: colours, deadlines, dramatic requests. Stays on your device.' },
];
