// Shared storefront UI: announcement bar, header, cart drawer, smooth scroll.
// Works with any cart adapter from cart.js.
import { icon, esc } from './art.js';

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (n) => `$${n.toFixed(2).replace(/\.00$/, '')}`;

export function announcement() {
  const bar = $('.announce');
  if (!bar) return;
  const items = $$('.announce__item', bar);
  if (items.length < 2 || reduced()) { bar.classList.add('is-static'); return; }
  let i = 0, paused = false, t;
  const btn = $('.announce__pause', bar);
  const tick = () => { if (paused || document.hidden) return; items[i].classList.remove('is-on'); i = (i + 1) % items.length; items[i].classList.add('is-on'); };
  t = setInterval(tick, 5000);
  bar.addEventListener('mouseenter', () => (paused = true));
  bar.addEventListener('mouseleave', () => (paused = btn?.getAttribute('aria-pressed') === 'true'));
  bar.addEventListener('focusin', () => (paused = true));
  btn?.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', on); paused = on;
    btn.innerHTML = icon(on ? 'play' : 'pause'); btn.setAttribute('aria-label', on ? 'Play announcements' : 'Pause announcements');
  });
  return () => clearInterval(t);
}

// ---------- page scroll lock ----------
// While the cart drawer, the menu or a modal is open the page behind stays put:
// html gets overflow: hidden (the scrollbar's width is padded back so nothing shifts), Lenis stops,
// and a touchmove guard cancels any touch that would not scroll something inside the open layer
// (iOS has not always honoured overflow: hidden on the page). The scroll position is put back on release.
const layers = new Set();
let lenisRef = null;
let savedY = 0;
let lastTouch = null;
const canScroll = (from, layer, dx, dy) => {
  const vertical = Math.abs(dy) >= Math.abs(dx);
  for (let n = from; n && n !== layer.parentElement; n = n.parentElement) {
    if (!(n instanceof Element)) continue;
    const s = getComputedStyle(n);
    if (vertical) {
      if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1 && (dy > 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1)) return true;
    } else if (/(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1 && (dx > 0 ? n.scrollLeft > 0 : n.scrollLeft + n.clientWidth < n.scrollWidth - 1)) return true;
  }
  return false;
};
const onTouchStart = (e) => { const t = e.touches[0]; lastTouch = t ? [t.clientX, t.clientY] : null; };
const onTouchMove = (e) => {
  if (e.touches.length > 1 || !lastTouch) return; // pinch-zoom stays available
  const t = e.touches[0];
  const dx = t.clientX - lastTouch[0]; const dy = t.clientY - lastTouch[1];
  lastTouch = [t.clientX, t.clientY];
  const layer = [...layers].find((l) => l.contains(e.target));
  if (layer && canScroll(e.target, layer, dx, dy)) return;
  if (e.cancelable) e.preventDefault();
};
export function lockScroll(layer) {
  if (!layer || layers.has(layer)) return;
  layers.add(layer);
  if (layers.size > 1) return;
  const root = document.documentElement;
  savedY = scrollY;
  root.style.setProperty('--lock-gap', `${Math.max(0, innerWidth - root.clientWidth)}px`);
  root.classList.add('is-locked');
  lenisRef?.stop();
  addEventListener('touchstart', onTouchStart, { passive: true });
  addEventListener('touchmove', onTouchMove, { passive: false });
}
export function unlockScroll(layer) {
  if (!layers.delete(layer) || layers.size) return;
  document.documentElement.classList.remove('is-locked');
  removeEventListener('touchstart', onTouchStart);
  removeEventListener('touchmove', onTouchMove);
  lastTouch = null;
  if (Math.abs(scrollY - savedY) > 1) scrollTo(0, savedY);
  lenisRef?.start();
}
// Every modal <dialog> (cart drawer, exit offer, checkout note) locks the page while it is open,
// whichever code path opens or closes it.
export function watchModals(root = document) {
  const sync = (d) => {
    let modal = d.open;
    try { modal = d.matches(':modal'); } catch { /* older engines: open is close enough */ }
    if (modal) lockScroll(d); else unlockScroll(d);
  };
  const mo = new MutationObserver((ms) => ms.forEach((m) => sync(m.target)));
  $$('dialog', root).forEach((d) => { d.setAttribute('data-lenis-prevent', ''); mo.observe(d, { attributes: true, attributeFilter: ['open'] }); if (d.open) sync(d); });
}

export function header() {
  const h = $('.site-header');
  const menuBtn = $('.menu-btn');
  const nav = $('#site-nav');
  const small = matchMedia('(max-width: 899px)');
  const isOpen = () => menuBtn?.getAttribute('aria-expanded') === 'true';
  const setMenu = (open) => {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute('aria-expanded', open);
    // the panel hangs from the header's bottom edge and fills the rest of the screen
    if (open) nav.style.setProperty('--nav-top', `${Math.max(0, Math.round(h?.getBoundingClientRect().bottom ?? 0))}px`);
    nav.classList.toggle('is-open', open);
    nav.toggleAttribute('data-lenis-prevent', open);
    document.body.classList.toggle('menu-open', open);
    if (open) lockScroll(nav); else unlockScroll(nav);
    // the menu's product row loads its photos the first time it opens
    if (open) nav.querySelectorAll('img[data-src]').forEach((im) => { im.src = im.dataset.src; im.removeAttribute('data-src'); });
  };
  menuBtn?.addEventListener('click', () => setMenu(!isOpen()));
  nav?.addEventListener('click', (e) => { if (e.target.closest('a') && isOpen()) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { setMenu(false); menuBtn.focus(); } });
  small.addEventListener?.('change', () => { if (!small.matches && isOpen()) setMenu(false); });
  let last = 0;
  addEventListener('scroll', () => { const y = scrollY; h?.classList.toggle('is-scrolled', y > 8); last = y; }, { passive: true });
}

export async function smoothScroll() {
  if (reduced() || matchMedia('(pointer: coarse)').matches) return null;
  const { default: Lenis } = await import('lenis');
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenisRef = lenis;
  if (layers.size) lenis.stop();
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -72 }); $(id).setAttribute('tabindex', '-1'); $(id).focus({ preventScroll: true }); }
  }));
  return lenis;
}

export function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('is-on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('is-on'), 2600);
}

// ---------- cart drawer ----------
export function cartDrawer(cart, opts = {}) {
  const dlg = $('#cart-drawer');
  const FREE = opts.freeShipping ?? 60;
  const thumb = opts.thumb || (() => '');
  const est = opts.estimate || (() => null);
  const countEls = $$('[data-cart-count]');
  let opener = null;
  const open = () => { if (!dlg.open) { opener = document.activeElement; dlg.showModal(); lockScroll(dlg); } };
  const close = () => { dlg.classList.add('is-closing'); setTimeout(() => { dlg.close(); dlg.classList.remove('is-closing'); unlockScroll(dlg); if (opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true }); opener = null; }, reduced() ? 0 : 220); };
  $$('[data-open-cart]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); open(); }));
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close-cart]')) close(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

  const body = $('.drawer__body', dlg);
  const foot = $('.drawer__foot', dlg);
  const live = $('.drawer__live', dlg);

  let last = null;
  function render(c) {
    last = c;
    opts.onRender?.(c);
    countEls.forEach((el) => { el.textContent = c.count; el.hidden = c.count === 0; });
    $$('[data-cart-label]').forEach((el) => el.setAttribute('aria-label', `Cart, ${c.count} item${c.count === 1 ? '' : 's'}`));
    const tiers = $('.tiers', dlg);
    if (tiers && opts.progress) tiers.innerHTML = opts.progress(c);
    else if ($('.ship-bar', dlg)) {
      const left = Math.max(0, FREE - c.subtotal);
      const pct = Math.min(100, (c.subtotal / FREE) * 100);
      $('.ship-bar__msg', dlg).innerHTML = c.count === 0 ? `Free shipping on orders over ${money(FREE)}`
        : left > 0 ? `You're <strong>${money(left)}</strong> from free shipping` : '<strong>Free shipping unlocked.</strong> Nice.';
      $('.ship-bar__fill', dlg).style.transform = `scaleX(${pct / 100})`;
      $('.ship-bar', dlg).setAttribute('aria-valuenow', Math.round(pct));
    }
    if (!c.items.length) {
      body.innerHTML = `<div class="drawer__empty">
        <svg viewBox="0 0 120 140" width="96" aria-hidden="true" fill="none" stroke="#3B2A24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="50" y="8" width="20" height="40" rx="10"/><rect x="44" y="44" width="32" height="18" rx="3"/><path d="M48 62v8c0 4-22 8-22 22v38a6 6 0 0 0 6 6h56a6 6 0 0 0 6-6V92c0-14-22-18-22-22v-8"/><path d="M60 96c-4 5-6 8-6 11a6 6 0 0 0 12 0c0-3-2-6-6-11Z" stroke="#6E1F2B"/></svg>
        <p class="h4">Your bag is empty.</p><p class="muted">Skin that's had enough usually starts with the serum.</p>
        <a class="btn btn--primary" href="${opts.shopUrl || 'shop.html'}">Shop all six</a><a class="link" href="${opts.quizUrl || 'quiz.html'}">Or take the 2-minute skin quiz</a></div>`;
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    body.innerHTML = `<ul class="lines" role="list">${c.items.map((l) => l.gift ? `
      <li class="line line--gift" data-key="${esc(l.key)}">
        <span class="line__img" aria-hidden="true">${thumb(l)}</span>
        <div class="line__info"><span class="line__title">${esc(l.title)}</span><p class="line__meta">Gift with your order</p></div>
        <div class="line__price">${l.compareUnit ? `<s>${money(l.compareUnit)}</s>` : ''}<span>${l.unit === 0 ? 'Free' : money(l.line)}</span>
          <button type="button" class="link link--small" data-remove aria-label="Remove the free ${esc(l.title)}">No thanks</button></div>
      </li>` : `
      <li class="line" data-key="${esc(l.key)}">
        <a class="line__img" href="${l.url}" tabindex="-1" aria-hidden="true">${thumb(l)}</a>
        <div class="line__info">
          <a class="line__title" href="${l.url}">${esc(l.title)}</a>
          ${l.includes ? `<p class="line__incl">${esc(l.includes)}</p>` : ''}
          <p class="line__meta">${[l.variantTitle, l.plan ? (typeof l.plan === 'number' ? `Every ${l.plan} weeks, save 10%` : esc(l.plan)) : ''].filter(Boolean).join(' · ') || '&nbsp;'}</p>
          <div class="stepper" role="group" aria-label="Quantity for ${esc(l.title)}">
            <button type="button" class="stepper__btn" data-q="-1" aria-label="Remove one ${esc(l.title)}">${icon('minus')}</button>
            <output class="stepper__val" aria-live="polite">${l.qty}</output>
            <button type="button" class="stepper__btn" data-q="1" aria-label="Add one more ${esc(l.title)}">${icon('plus')}</button>
          </div>
        </div>
        <div class="line__price">${l.compareUnit ? `<s>${money(l.compareUnit * l.qty)}</s>` : ''}<span>${money(l.line)}</span>
          <button type="button" class="link link--small" data-remove>Remove</button></div>
      </li>`).join('')}</ul>${opts.extras ? opts.extras(c) : opts.upsell ? opts.upsell(c) : ''}`;
    const tot = $('.drawer__totals', dlg);
    if (tot && opts.totals) tot.innerHTML = opts.totals(c);
    else $('.drawer__subtotal', dlg).textContent = money(c.subtotal);
    const e = est();
    $('.drawer__eta', dlg).innerHTML = e ? `${icon('truck')}<span>Arrives by <strong>${e.arrive}</strong>${e.minsLeft != null ? ` if you order in ${e.left}` : ''}</span>` : '';
    const gift = $('#gift', dlg); const note = $('#gift-note', dlg);
    gift.checked = c.gift; note.value = c.note; $('.gift__note', dlg).hidden = !c.gift;
  }

  body.addEventListener('click', async (e) => {
    const up = e.target.closest('[data-upsell]');
    if (up) { up.disabled = true; await cart.add([{ handle: up.dataset.upsell, variantId: up.dataset.variant ? +up.dataset.variant : undefined }], { label: up.dataset.label }); return; }
    const li = e.target.closest('.line'); if (!li) return;
    const key = li.dataset.key;
    const line = last?.items.find((l) => String(l.key) === key);
    const btn = e.target.closest('[data-q]');
    const cur = +($('.stepper__val', li)?.textContent || 0);
    const gone = e.target.closest('[data-remove]') || (btn && cur + +btn.dataset.q <= 0);
    if (gone && line) opts.onRemove?.(line);
    if (btn && !gone) { await cart.setQty(key, Math.max(0, cur + +btn.dataset.q)); live.textContent = `Quantity updated to ${Math.max(0, cur + +btn.dataset.q)}`; }
    if (gone) {
      await cart.setQty(key, 0);
      if (!$('.downsell', dlg)) live.textContent = 'Item removed from bag';
      ($('.downsell button', dlg) || $('.line .stepper__btn', dlg) || $('[data-close-cart]', dlg))?.focus();
    }
  });
  const gift = $('#gift', dlg); const note = $('#gift-note', dlg);
  gift?.addEventListener('change', () => { $('.gift__note', dlg).hidden = !gift.checked; cart.setGift(gift.checked, note.value); });
  note?.addEventListener('change', () => cart.setGift(gift.checked, note.value));

  document.addEventListener('cart:change', (e) => {
    const d = e.detail;
    if (d.added && !d.silent && opts.onAdded?.(d)) { render(d.cart); opts.onChange?.(d); return; }
    render(d.cart);
    if (d.added && !d.silent) { open(); live.textContent = `${d.label || 'Item'} added to bag. Subtotal ${money(d.cart.subtotal)}.`; }
    opts.onChange?.(d);
  });
  cart.get().then(render);
  return { open, close, render: (c) => render(c || last) };
}

// Disclosure accordions animate height; <details> keeps them accessible without JS.
export function accordions(root = document) {
  $$('details.acc', root).forEach((d) => {
    const s = $('summary', d);
    s.addEventListener('click', (e) => {
      if (reduced()) return;
      e.preventDefault();
      const body = $('.acc__body', d);
      if (d.open) {
        const h = body.offsetHeight;
        body.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => (d.open = false);
      } else {
        d.open = true; const h = body.offsetHeight;
        body.animate([{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
    });
  });
}

// Generic stepper used on the product page
export function stepper(el, onChange) {
  const out = $('output', el);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const v = Math.min(9, Math.max(1, +out.value + +b.dataset.q)); out.value = v; out.textContent = v; onChange?.(v);
  });
}
