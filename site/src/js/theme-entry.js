// Shopify theme entry. Built by tools/build-theme.mjs into theme/assets/dew-theme.js.
// The same UI modules as the static storefront, wired to the Shopify AJAX Cart API.
import { announcement, header, cartDrawer, accordions, smoothScroll, watchModals } from './ui.js';
import { shopifyCart } from './cart.js';
import { carousel } from './widgets.js';
import { deliveryEstimate, fmtLeft, setCutoff } from './eta.js';
import { quizApp } from './quiz-app.js';
import { offers } from './offers.js';
import { heroVideo, heroParallax, routineFade, countUp } from './hero-video.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = window.DewTheme || {};
const fmt = (n) => `$${(+n).toFixed(2).replace(/\.00$/, '')}`;
const cart = shopifyCart();
setCutoff(cfg.cutoff);
const estimate = () => { const e = deliveryEstimate(); return { ...e, left: e.minsLeft != null ? fmtLeft(e.minsLeft) : null }; };

document.documentElement.classList.add('js');
announcement();
header();
watchModals();
// catalog for the offers: rendered by snippets/offer-catalog.liquid
const CAT = {};
try {
  JSON.parse($('#dew-catalog')?.textContent || '[]').filter(Boolean).forEach((p) => {
    const split = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((x) => x.trim()).filter(Boolean);
    CAT[p.handle] = { ...p, postAdd: split(p.postAdd), includes: split(p.includes), thumb: p.img ? `<img src="${p.img}" alt="" width="60" height="75" loading="lazy">` : '' };
  });
} catch { /* no catalog: offers stay quiet */ }
const catalog = { get: (h) => CAT[h] || null };
const checkout = () => {
  const held = offer.hold.active();
  location.href = `${cfg.routes?.root || '/'}checkout${held ? `?discount=${encodeURIComponent(held.code)}` : ''}`;
};
let drawer;
const offer = offers({
  cart, catalog, money: fmt, checkout, drawer: () => drawer,
  cfg: { freeShipping: cfg.freeShipping ?? 60, giftHandle: cfg.giftHandle, giftAt: cfg.giftAt, discountAt: cfg.discountAt, discountPct: cfg.discountPct, gapHandles: cfg.gapHandles || [], trialHandle: cfg.trialHandle, firstOrder: cfg.firstOrder || {}, exit: cfg.exit || {} },
});
drawer = cartDrawer(cart, {
  freeShipping: cfg.freeShipping ?? 60,
  estimate,
  shopUrl: cfg.routes?.all || '/collections/all',
  quizUrl: cfg.routes?.quiz || '/pages/skin-quiz',
  thumb: (l) => (l.image ? `<img src="${l.image}${l.image.includes('?') ? '&' : '?'}width=160" alt="" width="64" height="80" loading="lazy">` : ''),
  progress: offer.progress, extras: offer.extras, totals: offer.totals, onRemove: offer.onRemove,
  onRender: offer.onRender, onChange: offer.onChange, onAdded: offer.onAdded,
});
$$('[data-checkout]').forEach((b) => b.addEventListener('click', checkout));
offer.exitIntent(() => ['product', 'cart'].includes(cfg.template));
// the exit offer's customer form posted and came back successful: hold the code on the bag
if ($('#exit-offer [data-exit-success]') && sessionStorage.getItem('dt-exit-claim') === '1') {
  sessionStorage.removeItem('dt-exit-claim');
  offer.claim().then(() => { const d = $('#exit-offer'); $('[data-exit-form]', d).hidden = true; $('[data-exit-done]', d).hidden = false; d.showModal(); $('[data-exit-done]', d).focus(); });
}
accordions();
smoothScroll();

// home: the hero clip, the italic line's parallax, the routine photo cross-fade, the study numbers
heroVideo($('[data-hero-stage]'));
heroParallax($('.hero'));
routineFade($('#routine'));
countUp($('[data-count]'));

// reveal-on-scroll
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
$$('.reveal').forEach((e) => io.observe(e));

// bundle add-to-cart
$$('[data-add-bundle]').forEach((btn) => btn.addEventListener('click', async () => {
  const label = btn.textContent;
  if (btn.getAttribute('aria-disabled') === 'true') return;
  btn.setAttribute('aria-disabled', 'true'); btn.textContent = 'Adding…';
  try {
    const ids = btn.dataset.variants ? btn.dataset.variants.split(',').map((id) => ({ variantId: +id, qty: 1 })) : [{ variantId: +btn.dataset.variant, qty: 1 }];
    await cart.add(ids, { label: btn.dataset.label || 'The Routine' });
    btn.textContent = 'Added. Add another?';
  } catch (e) { btn.textContent = e.message || 'Could not add. Try again.'; }
  btn.removeAttribute('aria-disabled'); setTimeout(() => { btn.textContent = label; }, 4000);
}));

// quick add on product cards
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-add-variant]'); if (!b) return;
  e.preventDefault(); if (b.getAttribute('aria-disabled') === 'true') return; b.setAttribute('aria-disabled', 'true');
  b.closest('#exit-offer')?.close();
  const meta = b.dataset.handle ? { source: 'pdp', handle: b.dataset.handle } : {};
  try { await cart.add([{ variantId: +b.dataset.addVariant, qty: 1 }], { label: b.dataset.label, ...meta }); } finally { b.removeAttribute('aria-disabled'); }
});

$$('[data-carousel-root]').forEach(carousel);

// reviews: filter server-rendered review blocks
$$('[data-reviews-root]').forEach((root) => {
  const state = { type: 'All', concern: 'All', photo: false, all: false };
  const items = $$('.review', root);
  const count = $('[data-rev-count]', root);
  const more = $('[data-more-reviews]', root);
  const apply = () => {
    let shown = 0, match = 0;
    items.forEach((li) => {
      const ok = (state.type === 'All' || li.dataset.type === state.type) && (state.concern === 'All' || li.dataset.concern === state.concern) && (!state.photo || li.dataset.photo === 'true');
      if (ok) match++;
      const vis = ok && (state.all || shown < 3); if (vis) shown++;
      li.hidden = !vis;
    });
    const filtered = state.type !== 'All' || state.concern !== 'All' || state.photo;
    if (count) count.textContent = filtered ? `${match} of the ${items.length} most helpful match` : `The ${items.length} most helpful reviews`;
    if (more) { more.hidden = state.all || match <= 3; more.textContent = `Read all ${match} ${filtered ? 'matching ' : ''}reviews`; }
    $('[data-rev-empty]', root).hidden = match > 0;
  };
  $$('[data-filter]', root).forEach((seg) => {
    const pick = (b) => { $$('button', seg).forEach((x) => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); state[seg.dataset.filter] = b.dataset.v; apply(); };
    seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(b); });
    seg.addEventListener('keydown', (e) => {
      const bs = $$('button', seg); const i = bs.indexOf(document.activeElement);
      if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); const n = bs[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length]; pick(n); n.focus(); }
    });
  });
  $('[data-filter-photo]', root)?.addEventListener('change', (e) => { state.photo = e.target.checked; apply(); });
  more?.addEventListener('click', () => { state.all = true; apply(); });
  apply();
});

// product form: variant + selling plan price, stepper, AJAX add, ETA, sticky bar
$$('[data-product-form]').forEach((form) => {
  const priceEl = $('[data-price]');
  const qty = $('[name=quantity]', form);
  const atc = $('[data-atc]', form);
  if (!atc) return; // gift-with-purchase products can't be bought on their own
  const sticky = $('[data-sticky]');
  const disc = +(form.dataset.subDiscount || 0) / 100;
  const variant = () => $('[name=id]:checked', form) || $('[name=id]', form);
  const plan = () => $('[name=selling_plan]:checked', form);
  const update = () => {
    const v = variant(); const p = +v.dataset.price / 100; const cmp = v.dataset.compare ? +v.dataset.compare / 100 : null;
    const sub = plan() && plan().value;
    const unit = sub ? p * (1 - disc) : p;
    priceEl.innerHTML = `<span>${fmt(unit)}</span>${sub || cmp ? `<s><span class="sr-only">Regular price </span>${fmt(sub ? p : cmp)}</s>` : ''}`;
    atc.textContent = v.dataset.available === 'false' ? 'Sold out' : `Add to bag · ${fmt(unit * +qty.value)}`;
    atc.disabled = v.dataset.available === 'false';
    $$('[data-plan-price]', form).forEach((el) => { el.textContent = fmt(el.dataset.planPrice === 'sub' ? p * (1 - disc) : p); });
    // real scarcity only: tracked inventory at or below the theme setting
    const st = $('[data-stock]'); if (st) { const n = +v.dataset.stock; st.hidden = !(n > 0 && n <= +(form.dataset.lowStock || cfg.lowStock || 30)); st.textContent = `Only ${n} left from this batch.`; }
    if (sticky) $('[data-sticky-btn]', sticky).textContent = `Add · ${fmt(unit)}`;
  };
  form.addEventListener('change', update);
  $('.stepper', form)?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    qty.value = Math.min(9, Math.max(1, +qty.value + +b.dataset.q)); update();
  });
  const add = async (e) => {
    e?.preventDefault();
    atc.disabled = true;
    try {
      const p = plan();
      await cart.add([{ variantId: +variant().value, qty: +qty.value, plan: p && p.value ? +p.value : null }], { label: form.dataset.title, source: 'pdp', handle: form.dataset.handle, trigger: atc });
    } catch (err) { atc.textContent = err.message; }
    atc.disabled = false;
  };
  form.addEventListener('submit', add);
  if (sticky) {
    $('[data-sticky-btn]', sticky).addEventListener('click', add);
    new IntersectionObserver(([en]) => {
      const on = !en.isIntersecting && en.boundingClientRect.top < 0;
      sticky.classList.toggle('is-on', on); sticky.setAttribute('aria-hidden', !on); $('[data-sticky-btn]', sticky).tabIndex = on ? 0 : -1;
    }).observe($('[data-buy-row]', form));
  }
  update();
  // post-add candidates from the metafield, in case the catalog didn't include this product
  const h = form.dataset.handle;
  if (h && form.dataset.postAdd && CAT[h] && !CAT[h].postAdd.length) CAT[h].postAdd = form.dataset.postAdd.split(',').map((x) => x.trim());
  offer.recent(h, $('[data-recent]'));
});

// complete it: Shopify complementary recommendations, then related, via the Section Rendering API
$$('[data-recs-url]').forEach(async (el) => {
  const sec = el.closest('[data-complete]');
  for (const intent of ['complementary', 'related']) {
    try {
      const html = await fetch(`${el.dataset.recsUrl}&intent=${intent}`).then((r) => (r.ok ? r.text() : ''));
      const list = new DOMParser().parseFromString(html, 'text/html').querySelector('.complete__list');
      if (list && list.children.length) { el.replaceWith(list); return; }
    } catch { /* try the next intent */ }
  }
  if (sec) sec.hidden = true;
});

// honest delivery estimate
$$('[data-eta]').forEach((el) => {
  const render = () => {
    const e = estimate();
    $('[data-eta-text]', el).innerHTML = `${e.left ? `Order in the next <strong>${e.left}</strong> for dispatch today.` : `Ships ${e.ship}.`} <span class="muted">Arrives by ${e.arrive}.</span>`;
    $$('[data-eta-date]').forEach((d) => { d.textContent = e.arrive; });
  };
  render(); setInterval(render, 60000);
});

// skin quiz
$$('[data-quiz-root]').forEach((root) => {
  const data = JSON.parse($('[data-quiz-products]', root).textContent);
  // fill in artwork details when the dew.* metafields haven't been created yet
  const F = { 'oat-milk-cleanser': ['tube', '#B9C3AE', 1, 'Cleanse'], 'ceramide-serum': ['dropper', '#B7C6CF', 2, 'Repair'], 'barrier-cream': ['jar', '#D9C7AE', 3, 'Seal'], 'spf-40-fluid': ['fluid', '#E8BE9C', 3, 'Protect'], 'overnight-mask': ['jar', '#C7BACB', 0, 'Reset'], 'the-routine': ['jar', '#E9DDD3', 0, 'Bundle'] };
  Object.values(data.products).forEach((p) => { const f = F[p.handle]; if (f) { p.shape ||= f[0]; p.tint ||= f[1]; p.step ||= f[2]; p.stepName ||= f[3]; } p.tagline ||= ''; });
  quizApp(root, { byHandle: data.products, cart, money: fmt, routinePrice: data.routinePrice, routineCompare: data.routineCompare, url: (h) => `${cfg.routes?.root || '/'}products/${h}` });
});

// cart page steppers submit the native form
$$('[data-cart-form] .stepper').forEach((s) => s.addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const i = $('input', s); i.value = Math.max(0, +i.value + +b.dataset.q); s.closest('form').requestSubmit();
}));

// product gallery tabs (thumbnails are a tablist; arrow keys, arrow buttons and swipe move between them)
$$('.pdp__gallery').forEach((g) => {
  const th = $('[data-thumbs]', g); if (!th) return;
  let at = 0;
  const show = (i) => {
    const bs = $$('button', th); at = (i + bs.length) % bs.length;
    bs.forEach((b, j) => { b.setAttribute('aria-selected', j === at); b.tabIndex = j === at ? 0 : -1; });
    $$('.slide', g).forEach((s, j) => s.classList.toggle('is-on', j === at));
  };
  th.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show($$('button', th).indexOf(b)); });
  th.addEventListener('keydown', (e) => {
    const bs = $$('button', th); const i = bs.indexOf(document.activeElement);
    if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); const n = (i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length; show(n); bs[n].focus(); }
  });
  $('[data-gal-prev]', g)?.addEventListener('click', () => show(at - 1));
  $('[data-gal-next]', g)?.addEventListener('click', () => show(at + 1));
  const sl = $('.slides', g); let x0 = null;
  sl?.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  sl?.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1)); x0 = null; });
});
