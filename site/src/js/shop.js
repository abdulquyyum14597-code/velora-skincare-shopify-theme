import { boot, cart } from './boot.js';
import { listed as products, img, alt } from './data.js';
import { CONCERNS } from './sections.js';
import { card, wireAdds } from './cards.js';

boot();
const grid = document.querySelector('[data-grid]');
const seg = document.querySelector('[data-concern-filter]');
const sortSel = document.querySelector('[data-sort]');
const live = document.querySelector('[data-shop-live]');
const params = new URLSearchParams(location.search);
let concern = params.get('concern') || 'all';
const hero = document.querySelector('[data-shop-hero]');
const media = document.querySelector('[data-shop-media]');
media.dataset.photo = 'lineup';
const HERO = { all: { tint: 'mist', photo: 'lineup' }, redness: { tint: 'apricot', photo: 'hand-serum' }, tightness: { tint: 'sand', photo: 'hand-cream' }, breakouts: { tint: 'sage', photo: 'hand-cleanser' }, dullness: { tint: 'lilac', photo: 'tex-overnight-mask' } };

seg.innerHTML = [{ key: 'all', title: 'All' }, ...CONCERNS].map((c) => `<button type="button" role="radio" aria-checked="${c.key === concern}" tabindex="${c.key === concern ? 0 : -1}" data-c="${c.key}">${c.title}</button>`).join('');
seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; setConcern(b.dataset.c); });
seg.addEventListener('keydown', (e) => {
  const bs = [...seg.querySelectorAll('button')]; const i = bs.indexOf(document.activeElement);
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; setConcern(n.dataset.c); n.focus(); }
});
sortSel.addEventListener('change', render);

function setConcern(c) {
  concern = c;
  seg.querySelectorAll('button').forEach((b) => { b.setAttribute('aria-checked', b.dataset.c === c); b.tabIndex = b.dataset.c === c ? 0 : -1; });
  const u = new URL(location.href); c === 'all' ? u.searchParams.delete('concern') : u.searchParams.set('concern', c); history.replaceState(null, '', u);
  render();
}

function render() {
  const con = CONCERNS.find((c) => c.key === concern);
  let list = products.filter((p) => concern === 'all' || p.concerns.includes(concern));
  // the banner takes the concern's tint, photo and words
  const look = HERO[concern] || HERO.all;
  hero.dataset.tint = look.tint;
  document.querySelector('[data-shop-eyebrow]').textContent = con ? `Shop · for ${con.title.toLowerCase()} · ${list.length} products` : 'Shop all · 5 formulas, 2 sets, 1 trial kit';
  document.querySelector('[data-shop-title]').textContent = con ? `For ${con.title.toLowerCase()}.` : 'Everything we make.';
  document.querySelector('[data-shop-sub]').textContent = con ? con.text : 'Five formulas, two sets and a trial kit. All fragrance-free, all tested on skin that reacts to everything.';
  if (media.dataset.photo !== look.photo) { media.dataset.photo = look.photo; media.innerHTML = img(look.photo, alt(look.photo), { sizes: '(min-width: 900px) 40vw, 100vw', eager: true }); }
  const s = sortSel.value;
  if (s === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (s === 'price-desc') list.sort((a, b) => b.price - a.price);
  if (s === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  // in routine order the full set leads as a wide editorial tile
  const lead = concern === 'all' && s === 'routine' ? list.find((p) => p.handle === 'the-routine') : null;
  const quizTile = lead ? `<li class="tile-quiz-li" style="display:contents"><a class="tile-quiz" href="quiz.html">${img('skin-macro', '', { sizes: '(min-width: 900px) 25vw, 50vw' })}<span class="tile-quiz__copy"><span class="eyebrow">Not sure where to start?</span><span class="h3">Six questions, one routine that fits.</span><span>Take the skin quiz</span></span></a></li>` : '';
  const rest = list.filter((p) => p !== lead).map((p) => card(p, { h: 'h2', swipe: true }));
  if (quizTile) rest.splice(Math.min(2, rest.length), 0, quizTile); // after the wide Routine tile and two cards: the fourth slot
  grid.innerHTML = (lead ? card(lead, { feature: true, h: 'h2' }) : '') + rest.join('') || '<li class="empty"><p class="h4">Nothing here yet.</p></li>';
  live.textContent = `${list.length} products${con ? ` for ${con.title.toLowerCase()}` : ''}`;
}
wireAdds(grid, cart);
render();
