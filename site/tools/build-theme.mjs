// Builds the generated parts of the Shopify theme from the same sources as the static storefront:
//   assets/dew.css, assets/dew-theme.js (+ lazy chunks), fonts, the shoot's photos (photo-*.webp),
//   snippets generated from art.js (icons, and the drawn bottle used only when a product has no photos),
//   templates/index.json (blocks pre-filled with the real copy), then zips theme.zip.
import { build } from 'vite';
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as art from '../src/js/art.js';

const here = dirname(fileURLToPath(import.meta.url));
const SITE = resolve(here, '..');
const THEME = resolve(SITE, '../theme');
const A = (p) => resolve(THEME, 'assets', p);
const raw = JSON.parse(readFileSync(resolve(SITE, 'src/data/products.json'), 'utf8'));
const products = raw.data.products.edges.map(({ node }) => ({ ...node, ...node.metafields }));
const reviews = JSON.parse(readFileSync(resolve(SITE, 'src/data/reviews.json'), 'utf8'));
for (const d of ['assets', 'snippets', 'templates', 'sections', 'config', 'layout', 'locales']) mkdirSync(resolve(THEME, d), { recursive: true });

// ---------- JS ----------
for (const f of readdirSync(resolve(THEME, 'assets'))) if (/^dew-.*\.js$/.test(f)) unlinkSync(A(f));
await build({
  configFile: false,
  publicDir: false,
  logLevel: 'warn',
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: resolve(THEME, 'assets'), emptyOutDir: false, target: 'es2020', minify: true,
    lib: { entry: resolve(SITE, 'src/js/theme-entry.js'), formats: ['es'], fileName: () => 'dew-theme.js' },
    rollupOptions: { output: { chunkFileNames: 'dew-[name].js', inlineDynamicImports: false } },
  },
});

// ---------- CSS (fonts are declared in layout/theme.liquid with asset_url) ----------
let css = readFileSync(resolve(SITE, 'src/styles.css'), 'utf8');
css = css.replace(/@font-face\s*{[^}]*url\('\/fonts[^}]*}\n?/g, '');
writeFileSync(A('dew.css'), `/* Generated from site/src/styles.css by tools/build-theme.mjs */\n${css}`);

// ---------- fonts + images ----------
for (const f of readdirSync(resolve(SITE, 'public/fonts'))) copyFileSync(resolve(SITE, 'public/fonts', f), A(f));
for (const f of readdirSync(resolve(THEME, 'assets'))) if (/^photo-.*\.webp$/.test(f)) unlinkSync(A(f));
const FALLBACKS = ['shelf', 'lineup', 'pack-ceramide-serum', 'skin-macro', 'hand-serum', 'hand-cream', 'hand-cleanser',
  'tex-oat-milk-cleanser', 'tex-ceramide-serum', 'tex-barrier-cream', 'tex-spf-40-fluid', 'tex-overnight-mask'];
for (const f of readdirSync(resolve(SITE, 'public/photos'))) {
  const name = f.replace(/-\d+\.webp$/, '');
  if (FALLBACKS.includes(name)) copyFileSync(resolve(SITE, 'public/photos', f), A(`photo-${f}`));
}

// the hero clip: VP9 alpha, HEVC alpha and the alpha WebP poster
for (const f of readdirSync(resolve(SITE, 'public/video'))) copyFileSync(resolve(SITE, 'public/video', f), A(f));

// ---------- snippets ----------
const snip = (name, body) => writeFileSync(resolve(THEME, 'snippets', `${name}.liquid`), body);
const caseOf = (v, pairs, doc) => `{%- comment -%}${doc}{%- endcomment -%}\n{%- case ${v} -%}\n${pairs.map(([k, svg]) => `  {%- when '${k}' -%}\n    ${svg.replace(/\n\s*/g, ' ')}`).join('\n')}\n{%- endcase -%}\n`;

snip('icon', caseOf('icon', art.ICON_NAMES.map((n) => [n, art.icon(n)]), '\n  Dew Theory icon set: 24px grid, 1.5 stroke, round caps.\n  Usage: {% render \'icon\', icon: \'bag\' %}\n'));

// bottle: SVG templates per shape with Liquid placeholders
const liquidize = (svg) => svg
  .replace(/id="([gh])[0-9a-z]+"/g, 'id="$1{{ uid }}"').replace(/url\(#([gh])[0-9a-z]+\)/g, 'url(#$1{{ uid }})')
  .replace(/#ZZTINT/g, '{{ tint }}').replace(/>L1PLACE</g, '>{{ l1 }}<').replace(/>L2PLACE</g, '>{{ l2 }}<')
  .replace(/>SIZEPLACE</g, '>{{ size }}<').replace(/>09</g, '>{{ step_label }}<').replace(/\n\s*/g, ' ');
const shapes = ['tube', 'dropper', 'jar', 'fluid'].map((shape) => [shape, liquidize(art.bottleSVG({ shape, tint: '#ZZTINT', step: 9, title: 'L1PLACE L2PLACE', size: 'SIZEPLACE' }))]);
const byH = Object.fromEntries(products.map((p) => [p.handle, p]));
const bundle = art.bundleSVG(byH['the-routine'].includes.map((h) => byH[h]), 'The Routine: four bottles').replace(/\n\s*/g, ' ');
snip('bottle', `{%- comment -%}
  Product bottle illustration (our own SVG). Reads product.metafields.dew.{shape,tint,size,step};
  falls back to the Dew Theory catalogue by handle so it works before metafields exist.
  Usage: {% render 'bottle', product: product, uid: section.id %}
{%- endcomment -%}
{%- liquid
  assign shape = product.metafields.dew.shape.value
  assign tint = product.metafields.dew.tint.value
  assign size = product.metafields.dew.size.value
  assign step = product.metafields.dew.step.value
  if shape == blank
    case product.handle
${products.map((p) => `      when '${p.handle}'\n        assign shape = '${p.shape}'\n        assign tint = '${p.tint}'\n        assign size = '${p.size}'\n        assign step = ${p.step}`).join('\n')}
    endcase
  endif
  assign step_label = ''
  if step > 0
    assign step_label = '0' | append: step
  endif
  assign label = product.metafields.dew.label.value | default: product.title
  assign words = label | split: ' '
  if words.size > 2
    assign l2 = words | last
    assign l1 = label | remove_last: l2 | strip
  else
    assign l1 = words | first
    assign l2 = words | last
    if words.size == 1
      assign l2 = ''
    endif
  endif
  assign uid = uid | default: product.id | append: product.id
-%}
{%- case shape -%}
${shapes.map(([s, svg]) => `  {%- when '${s}' -%}\n    ${svg}`).join('\n')}
  {%- when 'bundle' -%}
    ${bundle}
  {%- else -%}
    {%- if product.featured_image -%}{{ product.featured_image | image_url: width: 600 | image_tag: loading: 'lazy', class: 'bottle' }}{%- endif -%}
{%- endcase -%}
`);

// ---------- templates/index.json with the real copy in blocks ----------
const blocks = (arr) => Object.fromEntries(arr.map((b, i) => [`${b.type}-${i + 1}`, b]));
const order = (o) => Object.keys(o);
const ing = [
  { big: '3:1:1', name: 'Ceramides NP, AP, EOP', pct: '3% · with cholesterol and fatty acids', claim: 'Refill the mortar between skin cells, in the 3:1:1 ratio skin uses, so water stays in and irritants stay out.', found: 'Ceramide Serum, Barrier Cream' },
  { big: '4%', name: 'Niacinamide', pct: 'Kept low on purpose', claim: 'Calms visible redness and helps skin make more of its own ceramides. Kept at 4% because 10% stings reactive skin.', found: 'Ceramide Serum' },
  { big: '5%', name: 'Panthenol', pct: 'Pro-vitamin B5', claim: 'Pulls water into the skin and holds it there. The reason the cream feels cool, not greasy, going on.', found: 'Barrier Cream, Oat Milk Cleanser' },
  { big: '8%', name: 'Squalane', pct: 'Plant-derived', claim: 'Matches an oil your skin already makes, so it sinks in instead of sitting on top. Doesn’t clog pores.', found: 'Barrier Cream, SPF 40 Fluid, Overnight Mask' },
  { big: '18%', name: 'Zinc oxide', pct: 'Mineral UV filter', claim: 'Sits on the surface and scatters UVA and UVB. The gentlest sunscreen filter for skin that reacts to everything.', found: 'SPF 40 Fluid' },
];
const conc = [
  ['redness', 'Redness', 'Flushes after cleansing, red patches by the nose, things that sting on contact.', 'ceramide-serum', 'hand-serum'],
  ['tightness', 'Tightness', 'Feels two sizes too small after washing, flakes by lunch, worse with the heating on.', 'barrier-cream', 'hand-cream'],
  ['breakouts', 'Breakouts', 'Congested, but stripping it dry only makes it angrier. Gentle beats harsh here.', 'oat-milk-cleanser', 'hand-cleanser'],
  ['dullness', 'Dullness', 'Rough, grey, light bounces off it unevenly. Usually a barrier that holds no water.', 'overnight-mask', 'tex-overnight-mask'],
];
const tex = [
  ['oat-milk-cleanser', 'Gel-cream, low foam', 'Rinses clean without the squeak.'],
  ['ceramide-serum', 'Watery serum', 'Sinks in within a minute, no tack.'],
  ['barrier-cream', 'Cushiony cream', 'Rich going on, no film after.'],
  ['spf-40-fluid', 'Sheer fluid', 'Zinc that dries down without a cast on most skin.'],
  ['overnight-mask', 'Whipped balm', 'Thick, but it stays off the pillow.'],
];
const dist = (r, n) => { const D = 5 - r; const c = { d4: Math.round(0.45 * D * n), d3: Math.round(0.125 * D * n), d2: Math.round(0.05 * D * n), d1: Math.round(0.0375 * D * n) }; return { d5: n - c.d4 - c.d3 - c.d2 - c.d1, ...c }; };
const S = {
  hero: { type: 'hero-photo', settings: { eyebrow: 'Barrier-repair skincare · fragrance-free', heading: 'Skincare for skin that’s', heading_italic: 'had enough.', text: 'Three steps, morning and night. Ceramides in the ratio your skin makes them, nothing that stings, and a barrier that holds water again in 28 days.', primary_label: 'Shop the Routine', primary_product: 'the-routine', secondary_label: 'Take the 2-minute skin quiz', secondary_link: '/pages/skin-quiz', pick_product: 'ceramide-serum', pick_label: 'On her: step 02', rating: '4.8', review_count: '3,912', stat_1: '−31%', stat_1_text: 'water loss in 28 days*', stat_2: '60 days', stat_2_text: 'to use it all, or a refund' },
    blocks: blocks([['Dullness', 'dullness', 35, 27, 'l'], ['Tightness', 'tightness', 58, 25, 'r'], ['Redness', 'redness', 68, 51, 'r'], ['Breakouts', 'breakouts', 41, 67, 'l']].map(([label, c, x, y, side]) => ({ type: 'concern', settings: { label, link: `/collections/all/concern-${c}`, x, y, side } }))) },
  best: { type: 'product-row', settings: { eyebrow: 'Start here', heading: 'The five formulas.', products: ['ceramide-serum', 'oat-milk-cleanser', 'barrier-cream', 'spf-40-fluid', 'overnight-mask'], link_label: 'Shop all, including sets', link: '/collections/all' } },
  promo: { type: 'promo-band', settings: { eyebrow: 'Giving it?', heading: 'Order by Dec 17 for standard delivery before Christmas Eve.', text: 'The Routine ships boxed, with a free gift note. Add yours in the bag.', product: 'the-routine', button_label: 'Give the Routine', end_date: '2026-12-17' } },
  routine: { type: 'routine-builder', settings: { eyebrow: 'The Routine', heading: 'Three steps. That’s the whole theory.', bundle_product: 'the-routine', bundle_fine: 'All four full sizes, about ten weeks of AM and PM. Ships free, with a free Overnight Mask Mini.', button_label: 'Add the Routine', image_alt: 'Cleanser, serum and barrier cream on a stone bathroom ledge by a window' },
    blocks: blocks([
      { type: 'step', settings: { product: 'oat-milk-cleanser', texture_fallback: 'tex-oat-milk-cleanser', text: 'A pH 5.5 gel-cream that lifts sunscreen in one pass and skips the squeaky, tight finish.' } },
      { type: 'step', settings: { product: 'ceramide-serum', texture_fallback: 'tex-ceramide-serum', text: 'Ceramides NP, AP and EOP at 3:1:1 with cholesterol, plus 4% niacinamide for the red patches.' } },
      { type: 'step', settings: { product: 'barrier-cream', product_2: 'spf-40-fluid', product_2_short: 'SPF 40', texture_fallback: 'tex-barrier-cream', text: '8% squalane seals the serum in at night. In the morning, 18% zinc oxide that dries down sheer.' } },
    ]) },
  ingredients: { type: 'ingredient-list', settings: { product: 'ceramide-serum', eyebrow: 'What’s in it', heading: 'Bricks <em>and mortar.</em>', text: 'Your skin cells are the bricks. Ceramides, cholesterol and fatty acids are the mortar, and reactive skin runs low on all three. Five ingredients put them back, each at a dose you can read off the label. No “clean”, no “toxin-free”.', button_label: 'Shop the Ceramide Serum' }, blocks: blocks(ing.map((i) => ({ type: 'ingredient', settings: { big: i.big, name: i.name, percent: i.pct, claim: i.claim, found_in: i.found } }))) },
  results: { type: 'results', settings: { eyebrow: 'Day 0 to day 28', heading: 'Less red. Less flaking. <em>Measured, not promised.</em>', disclaimer: '*Independent 28-day in-use study of 42 adults with sensitive or combination skin using the Routine AM and PM (Ann Arbor, MI, 2026). Water loss measured by Tewameter; redness graded under cross-polarised light. Individual results vary.', quote: '“Every formula goes on my own cheeks first, then on fifty people who react to everything. If it stings anyone, it goes back to the bench.”', name: 'Mira Halvorsen', role: 'formulation lead, Columbus, Ohio' },
    blocks: blocks([['−31%', 'Water lost through the skin'], ['88%', 'Saw less visible redness'], ['+46%', 'Hydration, 8 hours after one use']].map(([v, l]) => ({ type: 'stat', settings: { value: v, label: l } }))) },
  reviews: { type: 'reviews', settings: { eyebrow: 'Reviews', rating: '4.8', count: '3,912', repurchase: 94, fine: 'Every review is from a verified order. We publish all of them, including the ones that sting, and we answer the critical ones.', ...dist(4.8, 3912) },
    blocks: blocks(reviews.reviews.map((r) => ({ type: 'review', settings: { name: r.name, age: r.age, skin_type: r.type, concern: r.concern, product_name: r.product, rating: r.rating, date: r.date, title: r.title, body: r.body, has_photo: false, helpful: r.helpful, reply_by: r.reply?.by || '', reply: r.reply?.text || '' } }))) },
  quiz: { type: 'quiz-cta', settings: { eyebrow: 'Not sure where to start?', heading: 'Six questions. Two minutes. One routine that fits.', text: 'Answers move on by themselves. At the end you get your steps in the order you use them, and the set price if they add up to the Routine.', button_label: 'Take the skin quiz', button_link: '/pages/skin-quiz', image_alt: 'The five Dew Theory formulas in a row on off-white paper' } },
};
for (const k of Object.keys(S)) if (S[k].blocks) S[k].block_order = order(S[k].blocks);
writeFileSync(resolve(THEME, 'templates/index.json'), JSON.stringify({ sections: S, order: Object.keys(S) }, null, 2));

// ---------- zip ----------
const zip = resolve(SITE, '../theme.zip');
if (existsSync(zip)) unlinkSync(zip);
execFileSync('zip', ['-qr', zip, '.', '-x', '.*', '-x', '*/.DS_Store'], { cwd: THEME });
console.log('theme built:', zip);
