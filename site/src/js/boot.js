// Shared boot for every static page.
import '../styles.css';
import { announcement, header, cartDrawer, smoothScroll, accordions, watchModals } from './ui.js';
import { staticCart } from './cart.js';
import { FREE_SHIP, deliveryEstimate, fmtLeft, byHandle, money, OFFERS, img, packOf } from './data.js';
import { offers, codeHold } from './offers.js';
import { search } from './search.js';

document.documentElement.classList.add('js');
const hold = codeHold(OFFERS);
export const cart = staticCart({ giftHandle: OFFERS.giftHandle, giftAt: OFFERS.giftAt, discountAt: OFFERS.discountAt, discountPct: OFFERS.discountPct, code: () => hold.active() });

// every thumbnail (cart lines, add-ons, offers, quiz) is the product's packshot
export const thumbFor = (p, alt = '', sizes = '120px') => (p ? img(packOf(p.handle), alt, { sizes }) : '');

export function estimate() {
  const e = deliveryEstimate();
  return { ...e, left: e.minsLeft != null ? fmtLeft(e.minsLeft) : null };
}

// the catalog adapter offers.js reads (the theme builds the same shape from Liquid)
const LINES = { 'overnight-mask': 'Two nights a week, in place of the cream.', 'seven-day-kit': 'All four steps in minis, one week.', 'ceramide-serum-travel': 'The same serum, 10 ml. About two weeks.' };
const entry = (p) => p && ({
  handle: p.handle, title: p.title, price: p.variants[0].price, compareAt: p.variants[0].compareAt, variantId: p.variants[0].id,
  thumb: thumbFor(p), tags: p.tags, downsell: p.downsell || '', postAdd: p.postAdd || [], includes: p.includes || [],
  line: LINES[p.handle] || `${p.tagline.split('.')[0]}.`, available: p.variants[0].stock > 0, url: `product.html?handle=${p.handle}`,
});
const memo = {};
export const catalog = { get: (h) => (h in memo ? memo[h] : (memo[h] = entry(byHandle[h]) || null)) };
const checkout = () => document.getElementById('checkout-dialog').showModal();
export let offer;

export function boot() {
  announcement();
  header();
  watchModals();
  let drawer;
  offer = offers({ cart, catalog, cfg: { ...OFFERS, freeShipping: FREE_SHIP, exit: { enabled: true } }, money, checkout, drawer: () => drawer });
  drawer = cartDrawer(cart, {
    freeShipping: FREE_SHIP, thumb: (l) => thumbFor(byHandle[l.handle]), estimate,
    progress: offer.progress, extras: offer.extras, totals: offer.totals, onRemove: offer.onRemove,
    onRender: offer.onRender, onChange: offer.onChange, onAdded: offer.onAdded,
  });
  document.querySelectorAll('[data-checkout]').forEach((b) => b.addEventListener('click', checkout));
  const kit = catalog.get(OFFERS.trialHandle); const kitEl = document.querySelector('[data-exit-kit]');
  if (kit && kitEl) kitEl.innerHTML = `<span class="offer__img">${kit.thumb}</span><div><strong>${kit.title} · ${money(kit.price)}</strong><p>${byHandle[kit.handle].tagline}</p></div><button class="btn btn--ghost btn--sm" type="button" data-offer-add="${kit.handle}">Add the kit</button>`;
  offer.exitIntent(() => document.body.classList.contains('page-product'));
  accordions();
  search();
  newsletter();
  reveal();
  const lenis = smoothScroll();
  return { lenis };
}

function newsletter() {
  const f = document.querySelector('.nl-form'); if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const i = f.querySelector('input'); const help = f.querySelector('.nl-form__help');
    if (!i.checkValidity()) { i.setAttribute('aria-invalid', 'true'); help.textContent = 'That email looks incomplete. Try name@domain.com.'; i.focus(); return; }
    i.removeAttribute('aria-invalid');
    help.textContent = 'Check your inbox: your code is DEW10, and it is on your bag for the next 15 minutes.';
    offer.claim();
    f.querySelector('button').textContent = 'Subscribed';
  });
}

export function reveal() {
  const els = document.querySelectorAll('.reveal:not(.is-in)');
  if (!('IntersectionObserver' in window)) return els.forEach((e) => e.classList.add('is-in'));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  els.forEach((e) => io.observe(e));
}
