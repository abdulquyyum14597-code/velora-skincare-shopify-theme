import { boot, cart, thumbFor, estimate, catalog, offer } from './boot.js';
import { byHandle, money, OFFERS, GALLERY, img, alt } from './data.js';
import { stars, esc, icon } from './art.js';
import { reviews, INGREDIENTS } from './sections.js';
import { tintOf } from './cards.js';

boot();
const $ = (s) => document.querySelector(s);
const handle = new URLSearchParams(location.search).get('handle') || 'ceramide-serum';
// an unknown handle is a dead link: say so instead of quietly showing another product
if (!byHandle[handle]) location.replace('404.html');
const p = byHandle[handle] || byHandle['ceramide-serum'];
const inside = (p.includes || []).map((h) => byHandle[h]);
document.title = `${p.title}: ${p.keyIngredients.slice(0, 2).join(', ')} | Dew Theory`;
// badges come from tags only: bestseller, back-in-stock, new
const badge = p.tags.includes('bestseller') ? 'Bestseller' : p.tags.includes('back-in-stock') ? 'Back in stock' : p.tags.includes('new') ? 'New' : '';
if (badge) { $('[data-badge]').textContent = badge; $('[data-badge]').hidden = false; }

$('[data-crumb]').textContent = p.title;
$('[data-title]').textContent = p.title;
$('[data-step-label]').textContent = p.shape === 'bundle' ? (p.mini ? 'Trial · four minis, seven days' : inside.length === 4 ? 'Three steps · four full sizes' : 'Steps 02 + 03 · two full sizes') : p.tags.includes('gift') ? 'Gift with purchase' : p.step ? `Step 0${p.step} · ${p.stepName}` : `${p.stepName} · two or three nights a week`;
if (p.rating) $('[data-rating]').innerHTML = `${stars(p.rating)} <span><strong>${p.rating}</strong> · ${p.reviewCount.toLocaleString()} reviews</span>`;
else { $('[data-rating]').textContent = 'New this season, no reviews yet'; $('[data-rating]').removeAttribute('href'); }
$('[data-tagline]').textContent = p.tagline;
$('[data-keys]').innerHTML = [...p.keyIngredients, p.size].map((k) => `<span class="chip">${esc(k)}</span>`).join('');
// how to use: when, how, and what comes next in the routine
const parts = p.includes ? p.includes.map((h) => byHandle[h]) : [p];
const nextOf = { 1: 'ceramide-serum', 2: 'barrier-cream', 3: null };
const nx = !p.includes && p.step && nextOf[p.step] && byHandle[nextOf[p.step]];
$('[data-how]').innerHTML = p.includes
  ? parts.map((q, i) => `<li class="how__step"><span class="how__n">0${i + 1}</span><div><p class="how__t"><a href="product.html?handle=${q.handle}">${esc(q.title)}</a> <span class="how__when">${q.when.join(' + ')}</span></p><p>${esc(q.howToUse.split('. ')[0])}.</p></div></li>`).join('')
  : `<li class="how__step"><span class="how__n">When</span><div><p class="how__t">${p.when.map((w, k) => (w === 'AM' ? 'morning' : 'night')).join(' and ').replace(/^./, (c) => c.toUpperCase())}</p><p>${p.step ? `Step 0${p.step} of three.` : 'Two or three nights a week, in place of the cream.'}</p></div></li>
     <li class="how__step"><span class="how__n">How</span><div><p class="how__t">${esc(p.howToUse.split('. ')[0])}.</p><p>${esc(p.howToUse.split('. ').slice(1).join('. '))}</p></div></li>
     <li class="how__step"><span class="how__n">Then</span><div><p class="how__t">${nx ? `<a href="product.html?handle=${nx.handle}">${esc(nx.title)}</a>` : 'That’s the routine.'}</p><p>${nx ? esc(nx.tagline) : 'In the morning, finish with SPF 40. At night, the cream is the last step.'}</p></div></li>`;
// that product's ingredients, at their doses
const pi = INGREDIENTS.filter((i) => parts.some((q) => i.in.includes(q.handle)));
if (pi.length) {
  $('[data-pdp-ing]').hidden = false;
  $('[data-pi-sub]').textContent = `${pi.length === 1 ? 'One ingredient does' : `${['', '', 'Two', 'Three', 'Four', 'Five'][pi.length]} ingredients do`} the heavy lifting in ${p.includes ? 'this set' : 'this formula'}. The full list is in the box above.`;
  const also = (i) => { const o = i.in.filter((h) => !parts.some((q) => q.handle === h)); return o.length ? `Also in ${o.map((h) => `<a href="product.html?handle=${h}">${esc(byHandle[h].title)}</a>`).join(', ')}` : 'Only in this formula'; };
  $('[data-pi-list]').innerHTML = pi.map((i) => `<li class="ing"><p class="ing__big" aria-hidden="true">${i.big}</p><div><h3 class="ing__name">${i.name}</h3><p class="ing__pct">${i.pct}</p></div><p class="ing__claim">${i.claim}</p><p class="ing__in">${also(i)}</p></li>`).join('');
}
$('[data-inci]').innerHTML = `<p>${esc(p.inci)}</p><p class="fine">Fragrance-free. No essential oils, no drying alcohol. Vegan, not tested on animals.</p>`;
{ const cl = $('[data-clinical]'); if (cl) cl.innerHTML = `<p>${esc(p.clinical)}</p>`; }
if (p.clinical) { const c = $('[data-clinical-show]'); c.hidden = false; c.innerHTML = `<p class="eyebrow">In the study</p><p>${esc(p.clinical)}</p>`; }
$('[data-desc]').innerHTML = p.html;
$('[data-about-h]').textContent = { 'ceramide-serum': 'Bricks and mortar.', 'oat-milk-cleanser': 'Clean, then stop.', 'barrier-cream': 'Seal it in overnight.', 'spf-40-fluid': 'Zinc, minus the flour.', 'overnight-mask': 'For the rough weeks.', 'the-routine': 'The whole theory.', 'repair-duo': 'Rebuild, then seal.', 'seven-day-kit': 'A week to find out.', 'ceramide-serum-travel': 'Two weeks to know.', 'overnight-mask-mini': 'On us.' }[p.handle];
$('[data-rev-h]').innerHTML = p.rating ? `<span class="big">${p.rating}</span> from ${p.reviewCount.toLocaleString()}` : '<span class="big">4.8</span> across the range';
$('[data-sticky-name]').innerHTML = `${esc(p.title)}<span data-sticky-price></span>`;

// ---------- gallery ----------
// real photos only: packshot, texture, in hand, on skin. Thumbs are tabs; arrows and swipe move between them.
const shots = GALLERY[p.handle] || [`pack-${p.handle}`];
$('[data-pdp]').dataset.tint = tintOf(p);
$('[data-band]').dataset.tint = tintOf(p);
const th = $('[data-thumbs]'); const sl = $('[data-slides]');
const label = (n) => (n.startsWith('pack') ? 'Product' : n.startsWith('tex') ? 'Texture' : n.startsWith('hand') ? 'In hand' : n === 'shelf' || n === 'lineup' ? 'On the shelf' : 'On skin');
th.innerHTML = shots.map((n, i) => `<button type="button" role="tab" id="t${i}" aria-controls="s${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-label="${label(n)}">${img(n, '', { sizes: '80px' })}</button>`).join('');
sl.innerHTML = shots.map((n, i) => `<div class="slide ${i === 0 ? 'is-on' : ''}" role="tabpanel" id="s${i}" aria-labelledby="t${i}">${img(n, alt(n), { sizes: '(min-width: 900px) 50vw, 100vw', eager: i === 0 })}<p class="slide__cap"><span>${label(n)}</span><span>${i + 1} / ${shots.length}</span></p></div>`).join('');
let at = 0;
const show = (i) => {
  at = (i + shots.length) % shots.length;
  th.querySelectorAll('button').forEach((b, j) => { b.setAttribute('aria-selected', j === at); b.tabIndex = j === at ? 0 : -1; });
  sl.querySelectorAll('.slide').forEach((s, j) => s.classList.toggle('is-on', j === at));
};
th.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show([...th.children].indexOf(b)); });
th.addEventListener('keydown', (e) => {
  const bs = [...th.children]; const i = bs.indexOf(document.activeElement);
  if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); const n = (i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length; show(n); bs[n].focus(); }
});
$('[data-gal-prev]').addEventListener('click', () => show(at - 1));
$('[data-gal-next]').addEventListener('click', () => show(at + 1));
let x0 = null;
sl.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
sl.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1)); x0 = null; });
$('[data-about-img]').innerHTML = img(shots[1] || shots[0], alt(shots[1] || shots[0]), { sizes: '(min-width: 900px) 50vw, 100vw' });

// ---------- buy box ----------
const form = $('[data-form]');
const sizes = $('[data-sizes]');
if (p.variants.length < 2) $('[data-sizes-wrap]').hidden = true;
// subscriptions are for refills of things you use up, not for a trial kit or the gift
const noSub = p.tags.includes('trial') || p.tags.includes('gift');
if (noSub) $('[data-plans-wrap]').hidden = true;
const isGiftOnly = p.tags.includes('gift');
if (isGiftOnly) document.querySelector('.express-pdp').hidden = true;
sizes.innerHTML = p.variants.map((v, i) => `<label><input type="radio" name="size" value="${v.id}" ${i === 0 ? 'checked' : ''}/><span>${esc(v.title)} · ${money(v.price)}${v.compareAt ? ` <em class="sizes__save">save ${money(v.compareAt - v.price)}</em>` : ''}</span></label>`).join('');
let weeks = 8;
const cur = () => p.variants.find((v) => v.id === form.size?.value) || p.variants[0];
const plan = () => form.querySelector('[name=plan]:checked').value;
const qtyOut = form.querySelector('output');
function update() {
  const v = cur(); const sub = plan() === 'sub';
  const unit = sub ? v.price * 0.9 : v.price;
  const cmp = sub ? v.price : v.compareAt;
  $('[data-price]').innerHTML = `<span>${money(unit)}</span>${cmp ? `<s><span class="sr-only">Regular price </span>${money(cmp)}</s>` : ''}${sub ? `<span class="save">Every ${weeks} weeks</span>` : ''}`;
  $('[data-p-once]').textContent = money(v.price);
  $('[data-p-sub]').textContent = money(v.price * 0.9);
  $('[data-atc]').textContent = isGiftOnly ? `Free with orders over ${money(OFFERS.giftAt)}` : `Add to bag · ${money(unit * +qtyOut.value)}`;
  $('[data-atc]').disabled = isGiftOnly;
  $('[data-sticky-btn]').textContent = `Add · ${money(unit)}`;
  // Shop Pay Installments: 4 interest-free payments on orders from $50 (the theme uses the real payment_terms)
  const total = unit * +qtyOut.value;
  const inst = $('[data-installments]'); inst.hidden = total < 50; inst.innerHTML = total >= 50 ? `Or 4 interest-free payments of <strong>${money(Math.round(total * 25) / 100)}</strong> with Shop Pay` : '';
  // real scarcity only: the line appears below the stock threshold, from the variant's real quantity
  const st = $('[data-stock]');
  st.hidden = !(v.stock > 0 && v.stock <= OFFERS.lowStock); st.textContent = `Only ${v.stock} left from this batch. The next batch ships Dec 19.`;
}
form.addEventListener('change', update);
$('[data-freq]').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  e.preventDefault(); weeks = +b.dataset.w;
  $('[data-freq]').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  form.querySelector('[value=sub]').checked = true; update();
});
form.querySelector('.stepper').addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const v = Math.min(9, Math.max(1, +qtyOut.value + +b.dataset.q)); qtyOut.value = v; qtyOut.textContent = v; update();
});
const add = async () => {
  const btn = $('[data-atc]'); btn.disabled = true;
  await cart.add([{ handle: p.handle, variantId: cur().id, qty: +qtyOut.value, plan: plan() === 'sub' ? weeks : null }], { label: p.title, source: 'pdp', handle: p.handle, trigger: btn });
  btn.disabled = false;
};
form.addEventListener('submit', (e) => { e.preventDefault(); add(); });
$('[data-sticky-btn]').addEventListener('click', add);
update();

// delivery estimate with an honest countdown to the 2 pm ET cutoff
const etaEl = $('[data-eta]');
const renderEta = () => {
  const e = estimate();
  etaEl.innerHTML = `${icon('truck')}<span>${e.left ? `Order in the next <strong>${e.left}</strong> for dispatch today.` : `Ships ${e.ship} from Columbus, OH.`} <span class="muted">Arrives by ${e.arrive}.</span></span>`;
  $('[data-assure]').innerHTML = [['bottle', '60 days to use it all, or a refund'], ['return', 'Unopened: free returns, 30 days'], ['shield', 'Fragrance-free, no essential oils']].map(([ic, t]) => `<li>${icon(ic)}<span>${t}</span></li>`).join('');
};
renderEta(); setInterval(renderEta, 60000);

// downsell under the buy box: a cheaper way in
const ds = p.downsell && byHandle[p.downsell];
if (ds) { const el = $('[data-downsell-link]'); el.hidden = false; el.innerHTML = `Not ready for the full ${p.shape === 'bundle' ? 'set' : 'size'}? <a href="product.html?handle=${ds.handle}">Start with the ${esc(ds.title.replace(/^Ceramide Serum /, ''))}, ${money(ds.price)}</a>`; }

// frequently bought together: a real bundle product at a real bundle price
const bundle = p.bundle && byHandle[p.bundle];
if (bundle) {
  const parts = bundle.includes.map((h) => byHandle[h]);
  const bv = bundle.variants[0];
  const el = $('[data-fbt]'); el.hidden = false;
  el.innerHTML = `<p class="eyebrow">Usually bought together</p>
    <div class="fbt__row">${parts.map((q, i) => `${i ? '<span class="fbt__plus" aria-hidden="true">+</span>' : ''}<a class="fbt__item" href="product.html?handle=${q.handle}">${img(`pack-${q.handle}`, '', { sizes: '96px' })}<span>${esc(q.title.replace(' Fluid', ''))}</span></a>`).join('')}</div>
    <div class="fbt__buy"><p><strong>${esc(bundle.title)}</strong> <span class="fbt__price">${money(bv.price)}</span> <s>${money(bv.compareAt)}</s> <span class="save">Save ${money(bv.compareAt - bv.price)}</span></p>
    <button class="btn btn--ghost" type="button" data-fbt-add>Add all ${parts.length} · ${money(bv.price)}</button></div>`;
  $('[data-fbt-add]').addEventListener('click', async (e) => { e.target.disabled = true; await cart.add([{ handle: bundle.handle }], { label: bundle.title, source: 'pdp', handle: bundle.handle }); e.target.disabled = false; });
}

offer.recent(p.handle, $('[data-recent]'));
document.documentElement.classList.remove('pdp-wait'); // the buy box is filled: show it (see product.html)

// sticky add-to-cart once the main button leaves the viewport
const sticky = $('[data-sticky]');
let pastBuy = false, atFoot = false;
const syncSticky = () => { const on = pastBuy && !atFoot; sticky.classList.toggle('is-on', on); sticky.setAttribute('aria-hidden', !on); $('[data-sticky-btn]').tabIndex = on ? 0 : -1; };
new IntersectionObserver(([e]) => { pastBuy = !e.isIntersecting && e.boundingClientRect.top < 0; syncSticky(); }).observe($('[data-buy-row]'));
// it steps aside when the footer arrives, so it never covers the last lines of the page
new IntersectionObserver(([e]) => { atFoot = e.isIntersecting; syncSticky(); }).observe(document.querySelector('.newsletter') || document.querySelector('.site-footer'));

reviews(document.querySelector('#reviews'), p.rating ? { product: p.title, rating: p.rating, total: p.reviewCount } : { product: p.title });
