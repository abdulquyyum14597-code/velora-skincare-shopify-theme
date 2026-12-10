// Home-page sections that also back the product page (reviews) and quiz.
import { stars, icon, esc } from './art.js';
import { byHandle, img, alt } from './data.js';
import reviewsData from '../data/reviews.json';

export const CONCERNS = [
  { key: 'redness', title: 'Redness', text: 'Flushes after cleansing, red patches by the nose, things that sting on contact.', pick: 'ceramide-serum', photo: 'hand-serum' },
  { key: 'tightness', title: 'Tightness', text: 'Feels two sizes too small after washing, flakes by lunch, worse with the heating on.', pick: 'barrier-cream', photo: 'hand-cream' },
  { key: 'breakouts', title: 'Breakouts', text: 'Congested, but stripping it dry only makes it angrier. Gentle beats harsh here.', pick: 'oat-milk-cleanser', photo: 'hand-cleanser' },
  { key: 'dullness', title: 'Dullness', text: 'Rough, grey, light bounces off it unevenly. Usually a barrier that holds no water.', pick: 'overnight-mask', photo: 'tex-overnight-mask' },
];

export function renderConcerns(el) {
  el.innerHTML = CONCERNS.map((c) => `<li><a class="concern reveal" href="shop.html?concern=${c.key}">
    <span class="concern__media">${img(c.photo, '', { sizes: '(min-width: 900px) 25vw, 50vw' })}</span>
    <h3 class="concern__title">${c.title}</h3><p class="concern__text">${c.text}</p>
    <span class="concern__foot">Start with ${esc(byHandle[c.pick].title)} ${icon('arrow')}</span></a></li>`).join('');
}

export const INGREDIENTS = [
  { key: 'ceramides', big: '3:1:1', name: 'Ceramides NP, AP, EOP', pct: '3% · with cholesterol and fatty acids', claim: 'Refill the mortar between skin cells, in the 3:1:1 ratio skin uses, so water stays in and irritants stay out.', in: ['ceramide-serum', 'barrier-cream'] },
  { key: 'niacinamide', big: '4%', name: 'Niacinamide', pct: 'Kept low on purpose', claim: 'Calms visible redness and helps skin make more of its own ceramides. Kept at 4% because 10% stings reactive skin.', in: ['ceramide-serum'] },
  { key: 'panthenol', big: '5%', name: 'Panthenol', pct: 'Pro-vitamin B5', claim: 'Pulls water into the skin and holds it there. The reason the cream feels cool, not greasy, going on.', in: ['barrier-cream', 'oat-milk-cleanser'] },
  { key: 'squalane', big: '8%', name: 'Squalane', pct: 'Plant-derived', claim: 'Matches an oil your skin already makes, so it sinks in instead of sitting on top. Doesn’t clog pores.', in: ['barrier-cream', 'spf-40-fluid', 'overnight-mask'] },
  { key: 'zinc', big: '18%', name: 'Zinc oxide', pct: 'Mineral UV filter', claim: 'Sits on the surface and scatters UVA and UVB. The gentlest sunscreen filter for skin that reacts to everything.', in: ['spf-40-fluid'] },
];

export function renderIngredients(el) {
  el.innerHTML = INGREDIENTS.map((i) => `<li class="ing reveal">
    <p class="ing__big" aria-hidden="true">${i.big}</p>
    <div><h3 class="ing__name">${i.name}</h3><p class="ing__pct">${i.pct}</p></div>
    <p class="ing__claim">${i.claim}</p>
    <p class="ing__in">In ${i.in.map((h) => `<a href="product.html?handle=${h}">${esc(byHandle[h].title)}</a>`).join(', ')}</p></li>`).join('');
}

export const TEXTURES = [
  ['oat-milk-cleanser', 'Gel-cream, low foam', 'Rinses clean without the squeak.'],
  ['ceramide-serum', 'Watery serum', 'Sinks in within a minute, no tack.'],
  ['barrier-cream', 'Cushiony cream', 'Rich going on, no film after.'],
  ['spf-40-fluid', 'Sheer fluid', 'Zinc that dries down without a cast on most skin.'],
  ['overnight-mask', 'Whipped balm', 'Thick, but it stays off the pillow.'],
];
export function renderTextures(el) {
  el.innerHTML = TEXTURES.map(([h, t, d]) => `<li class="tex"><a href="product.html?handle=${h}">
    <span class="tex__media">${img(`tex-${h}`, alt(`tex-${h}`), { sizes: '(min-width: 900px) 24vw, 70vw' })}</span>
    <span class="tex__t">${t}</span><span class="tex__n">${esc(byHandle[h].title)}</span><span class="tex__d">${d}</span></a></li>`).join('');
}

export { carousel } from './widgets.js';

// review photos are product shots only: no faces presented as customers
const REVIEW_PHOTO = { serum: 'hand-serum', routine: 'shelf', mask: 'tex-overnight-mask', cream: 'hand-cream' };
const photoFor = (k) => (k && REVIEW_PHOTO[k] ? `<div class="review__photos">${img(REVIEW_PHOTO[k], '', { sizes: '96px' })}</div>` : '');

// Star bars that agree with the stated average: the gap to 5.0 is split across 4, 3, 2 and 1 star.
export function distribution(rating, n) {
  const D = 5 - rating;
  const p = { 4: 0.45 * D, 3: (0.25 * D) / 2, 2: (0.15 * D) / 3, 1: (0.15 * D) / 4 };
  const c = { 4: Math.round(p[4] * n), 3: Math.round(p[3] * n), 2: Math.round(p[2] * n), 1: Math.round(p[1] * n) };
  c[5] = n - c[4] - c[3] - c[2] - c[1];
  return c;
}

export function reviews(root, { product, rating = 4.8, total: reviewTotal = 3912 } = {}) {
  const list = root.querySelector('[data-reviews]');
  const count = root.querySelector('[data-rev-count]');
  const dist = root.querySelector('[data-dist]');
  const d = distribution(rating, reviewTotal); const total = reviewTotal;
  if (dist) dist.innerHTML = [5, 4, 3, 2, 1].map((s) => `<div class="dist__row"><span>${s} star</span><span class="dist__bar"><span style="width:${(d[s] / total) * 100}%"></span></span><span>${d[s].toLocaleString()}</span></div>`).join('');
  const state = { type: 'All', concern: 'All', photo: false, all: false };
  const moreBtn = document.createElement('button');
  moreBtn.type = 'button'; moreBtn.className = 'btn btn--ghost more-reviews';
  moreBtn.addEventListener('click', () => { state.all = true; render(); list.children[3]?.querySelector('h3')?.setAttribute('tabindex', '-1'); list.children[3]?.querySelector('h3')?.focus({ preventScroll: true }); });
  list.after(moreBtn);
  const seg = (key, opts) => {
    const el = root.querySelector(`[data-filter="${key}"]`); if (!el) return;
    el.innerHTML = ['All', ...opts].map((o) => `<button type="button" role="radio" aria-checked="${o === 'All'}" tabindex="${o === 'All' ? 0 : -1}">${o}</button>`).join('');
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pick(el, b, key); });
    el.addEventListener('keydown', (e) => {
      const bs = [...el.querySelectorAll('button')]; const i = bs.indexOf(document.activeElement);
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); const n = bs[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length]; pick(el, n, key); n.focus(); }
    });
  };
  const pick = (el, b, key) => { el.querySelectorAll('button').forEach((x) => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); state[key] = b.textContent; render(); };
  seg('type', ['Dry', 'Oily', 'Combination', 'Sensitive']);
  seg('concern', ['Redness', 'Tightness', 'Breakouts', 'Dullness']);
  root.querySelector('[data-filter-photo]')?.addEventListener('change', (e) => { state.photo = e.target.checked; render(); });
  function render() {
    let rs = reviewsData.reviews;
    // on a product page, only that product's reviews; sets and minis fall back to the routine's
    let ownN = 0;
    if (product) { const own = rs.filter((r) => r.product === product); ownN = own.length; rs = [...own, ...rs.filter((r) => r.product !== product)]; }
    const pool = rs.length;
    rs = rs.filter((r) => (state.type === 'All' || r.type === state.type) && (state.concern === 'All' || r.concern === state.concern) && (!state.photo || r.photo));
    const filtered = state.type !== 'All' || state.concern !== 'All' || state.photo;
    const SHOW = 3;
    // honest counts: the seeded set is the most helpful reviews; filters work inside that set
    const most = pool === 1 ? 'The most helpful review' : `The ${pool} most helpful reviews`;
    count.textContent = filtered ? `${rs.length} match${rs.length === 1 ? 'es' : ''}, most helpful first` : product && ownN ? `Most helpful first: this formula, then the rest of the routine` : 'Most helpful first';
    const total = rs.length;
    moreBtn.hidden = state.all || total <= SHOW;
    moreBtn.textContent = `Show ${total - SHOW} more`;
    if (!state.all) rs = rs.slice(0, SHOW);
    list.innerHTML = rs.length ? rs.map((r) => `<li class="review">
      <div class="review__top">${stars(r.rating)}<span class="review__who"><strong>${esc(r.name)}</strong> · ${r.age} · Verified buyer · ${r.date}</span></div>
      <h3 class="review__title">${esc(r.title)}</h3>
      <p>${esc(r.body)}</p>
      <div class="review__tags"><span class="chip">${r.type}</span><span class="chip">${r.concern}</span><span class="chip chip--plain">${esc(r.product)}</span></div>
      ${r.reply ? `<div class="reply"><strong>Reply from ${esc(r.reply.by)}</strong>${esc(r.reply.text)}</div>` : ''}
      <p class="review__help">${r.helpful} people found this helpful</p></li>`).join('')
      : `<li class="empty"><p class="h4">No reviews match both filters yet.</p><p class="muted">Try a different skin type, or clear the filters.</p></li>`;
  }
  render();
}
