// Upsells, downsells and the quiet conversion details, shared by the static storefront and the
// Shopify theme. Everything goes through a `catalog` adapter and the cart adapter from cart.js:
//   catalog.get(handle) → { handle, title, price, compareAt, variantId, thumb, tags, downsell, postAdd[], line, available }
// Nothing here invents urgency: the only timers are a real code hold (stored with its own
// expiry, never restarted) and the real shipping cutoff.
import { esc, icon } from './art.js';
import { reduced } from './ui.js';

const $ = (s, r = document) => r.querySelector(s);
const ls = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } } };
const HOLD = 'dt-code-hold';
const RECENT = 'dt-recent';

// ---------- first-order code hold (honest countdown) ----------
export function codeHold(cfg) {
  const fo = cfg.firstOrder || {};
  const state = () => ls.get(HOLD);
  return {
    enabled: fo.enabled !== false && !!fo.code,
    active() { const s = state(); return s && !s.ended && s.exp > Date.now() ? s : null; },
    ended() { const s = state(); return !!(s && (s.ended || s.exp <= Date.now())); },
    claim() {
      const s = state();
      if (s) return s; // never restart a hold that already exists, even after it ended
      const n = { code: fo.code, pct: fo.pct, exp: Date.now() + (fo.holdMinutes || 15) * 60000 };
      ls.set(HOLD, n); return n;
    },
    end() { const s = state(); if (s && !s.ended) { s.ended = true; ls.set(HOLD, s); } },
    left() { const s = state(); return s ? Math.max(0, s.exp - Date.now()) : 0; },
  };
}
const mmss = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function offers({ cart, catalog, cfg, money, checkout, drawer }) {
  const hold = codeHold(cfg);
  const giftH = cfg.giftHandle;
  const isGift = (l) => !!giftH && l.handle === giftH;
  const spend = (c) => c.items.filter((l) => !isGift(l)).reduce((a, l) => a + l.line, 0);
  const inCart = (c, h) => c.items.some((l) => l.handle === h || (catalog.get(l.handle)?.includes || []).includes(h));
  const live = () => $('.drawer__live');
  const say = (t) => { const el = live(); if (el) { el.textContent = ''; requestAnimationFrame(() => { el.textContent = t; }); } };
  let last = { items: [], subtotal: 0, count: 0 };
  let downsell = null; // { from, item }
  let giftNote = '';

  // ---------- tiered progress: free shipping → free gift → % off ----------
  const tiers = () => [
    { at: cfg.freeShipping, label: 'Free shipping', short: 'Shipping' },
    cfg.giftAt && giftH && catalog.get(giftH) ? { at: cfg.giftAt, label: `Free ${catalog.get(giftH).title}`, short: 'Gift', gift: catalog.get(giftH) } : null,
    cfg.discountAt ? { at: cfg.discountAt, label: `${cfg.discountPct}% off the bag`, short: `${cfg.discountPct}% off` } : null,
  ].filter((t) => t && t.at > 0).sort((a, b) => a.at - b.at);

  function progress(c) {
    const T = tiers(); const s = spend(c); const max = T[T.length - 1].at;
    const nxt = T.find((t) => s < t.at);
    const msg = c.count === 0 ? `Free shipping over ${money(cfg.freeShipping)}${T[1] ? `, a gift over ${money(T[1].at)}` : ''}.`
      : nxt ? `<strong>${money(nxt.at - s)}</strong> to ${nxt.label.charAt(0).toLowerCase()}${nxt.label.slice(1)}`
      : `<strong>Everything unlocked.</strong> Free shipping, the gift and ${cfg.discountPct}% off.`;
    const pct = Math.min(100, (s / max) * 100);
    return `<p class="tiers__msg" id="tiers-msg">${msg}</p>
      <div class="tiers__track" role="progressbar" aria-labelledby="tiers-msg" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(max, Math.round(s))}" aria-valuetext="${money(s)} of ${money(max)}">
        <div class="tiers__fill" style="transform:scaleX(${pct / 100})"></div>
        ${T.map((t) => `<span class="tiers__node${s >= t.at ? ' is-on' : ''}" style="left:${(t.at / max) * 100}%">${t.gift ? `<span class="tiers__dot tiers__dot--gift">${t.gift.thumb}</span>` : '<span class="tiers__dot"></span>'}<span class="tiers__lbl">${t.short}<em>${money(t.at)}</em></span></span>`).join('')}
      </div>`;
  }

  // ---------- add-on cards ----------
  // visible text first, product name for screen readers inside the same label
  const addBtn = (it, label) => `<button class="btn btn--ghost btn--sm" type="button" data-offer-add="${esc(it.handle)}"><span>${label || `Add · ${money(it.price)}`}</span><span class="sr-only">, ${esc(it.title)}</span></button>`;
  const card = (it, line, label) => `<div class="addon"><span class="addon__img">${it.thumb}</span><div class="addon__txt"><strong>${esc(it.title)}</strong><span>${esc(line || it.line || '')}</span></div>${addBtn(it, label)}</div>`;
  const avail = (h, c) => { const it = catalog.get(h); return it && it.available !== false && !inCart(c, h) ? it : null; };

  function gapFiller(c) {
    if (!c.items.length) return '';
    const s = spend(c); const nxt = tiers().find((t) => s < t.at);
    const pool = (cfg.gapHandles || []).filter((h) => h !== downsell?.item.handle).map((h) => avail(h, c)).filter(Boolean);
    if (nxt && pool.length) {
      const gap = nxt.at - s;
      const fits = pool.filter((p) => p.price >= gap).sort((a, b) => a.price - b.price);
      const pick = (fits.length ? fits : pool.sort((a, b) => b.price - a.price)).slice(0, 2);
      const head = nxt.gift ? `Add ${money(gap)} more and the ${esc(nxt.gift.title)} comes free. These fit:`
        : nxt.at === cfg.freeShipping ? `Add ${money(gap)} more for free shipping. These fit:` : `${money(gap)} from ${cfg.discountPct}% off the whole bag:`;
      return `<section class="addons" aria-label="Suggestions"><p class="addons__h">${head}</p>${pick.map((p) => card(p)).join('')}</section>`;
    }
    // everything unlocked: one quiet suggestion that completes the routine
    const next = c.items.flatMap((l) => catalog.get(l.handle)?.postAdd || []).map((h) => avail(h, c)).find(Boolean);
    return next ? `<section class="addons" aria-label="Suggestion"><p class="addons__h">Completes your routine:</p>${card(next)}</section>` : '';
  }

  function downsellRow(c) {
    if (!downsell || inCart(c, downsell.item.handle)) return '';
    const it = downsell.item;
    return `<div class="downsell" role="group" aria-label="A smaller option"><span class="downsell__img">${it.thumb}</span><p>Not ready for ${esc(downsell.from)}? Try the <strong>${esc(it.title)}</strong> for ${money(it.price)}.</p>${addBtn(it, 'Add instead')}<button class="icon-btn icon-btn--sm" type="button" data-downsell-x aria-label="Dismiss suggestion">${icon('close')}</button></div>`;
  }

  function holdRow(c) {
    if (!hold.enabled || !c.items.length) return '';
    const a = hold.active();
    if (a) {
      const tierWins = cfg.discountAt && spend(c) >= cfg.discountAt;
      return `<div class="hold" data-hold><p>Your ${a.pct}% first-order code <strong>${esc(a.code)}</strong> is held for <span class="hold__t" data-hold-t>${mmss(hold.left())}</span>${tierWins ? `. Your ${cfg.discountPct}% tier beats it, so that applies instead.` : '. It comes off at checkout.'}</p></div>`;
    }
    const st = ls.get(HOLD);
    if (st && hold.ended() && Date.now() - st.exp < 30 * 60000) return `<div class="hold hold--ended"><p>Your first-order offer has ended. Shipping is still free over ${money(cfg.freeShipping)}.</p></div>`;
    return '';
  }

  function extras(c) {
    return `${giftNote && c.items.length ? `<p class="gift-note">${giftNote}</p>` : ''}${c.items.some(isGift) ? `<p class="gift-note">${esc(catalog.get(giftH)?.title || 'Your gift')} is on us while the bag stays over ${money(cfg.giftAt)}. If it drops below, the gift comes out.</p>` : ''}${downsellRow(c)}${holdRow(c)}${gapFiller(c)}`;
  }

  function totals(c) {
    const rows = [`<div class="drawer__row"><span>Subtotal</span><strong>${money(c.subtotal)}</strong></div>`];
    (c.discounts || []).forEach((d) => rows.push(`<div class="drawer__row drawer__row--disc"><span>${esc(d.title)}</span><span>−${money(d.amount)}</span></div>`));
    if ((c.discounts || []).length) rows.push(`<div class="drawer__row drawer__row--total"><span>Total</span><strong>${money(c.total)}</strong></div>`);
    return rows.join('');
  }

  // ---------- gift with purchase: added and removed through the cart API ----------
  let syncing = false;
  async function syncGift(c) {
    if (!giftH || !cfg.giftAt || syncing) return;
    const g = c.items.find(isGift); const s = spend(c); const gift = catalog.get(giftH);
    if (!gift) return;
    syncing = true;
    try {
      if (s >= cfg.giftAt && !g && c.items.length && ss.get('dt-gift-declined') !== '1') {
        giftNote = '';
        await cart.add([{ handle: giftH, variantId: gift.variantId, qty: 1, properties: { _gift: 'yes' } }], { silent: true });
        say(`${gift.title} added free. Your bag is over ${money(cfg.giftAt)}.`);
      } else if (g && (s < cfg.giftAt || !c.items.some((l) => !isGift(l)))) {
        giftNote = c.items.some((l) => !isGift(l)) ? `The free ${esc(gift.title)} came out: your bag is under ${money(cfg.giftAt)} now.` : '';
        await cart.setQty(g.key, 0, { silent: true });
        say(`Free gift removed. Your bag is under ${money(cfg.giftAt)}.`);
      } else if (g && g.qty > 1) {
        await cart.setQty(g.key, 1, { silent: true });
      }
    } finally { syncing = false; }
  }

  // ---------- post-add sheet ----------
  const sheet = $('#added-sheet');
  let sheetReturn = null;
  const sheetCounts = (c) => { $('[data-sheet-bag]', sheet).textContent = `View bag (${c.count})`; $('[data-sheet-checkout]', sheet).textContent = `Check out · ${money(c.total ?? c.subtotal)}`; };
  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    sheet.classList.remove('is-on');
    setTimeout(() => { sheet.hidden = true; }, reduced() ? 0 : 200);
    sheetReturn?.focus?.();
  }
  function showSheet(detail, c) {
    if (!sheet) return false;
    const src = catalog.get(detail.handle);
    const offer = (src?.postAdd || []).map((h) => avail(h, c)).find(Boolean);
    sheetReturn = detail.trigger || document.activeElement;
    $('[data-sheet-title]', sheet).textContent = `${detail.label || 'Item'} is in your bag.`;
    $('[data-sheet-body]', sheet).innerHTML = offer ? `<p class="sheet__lead">${offer.handle === 'oat-milk-cleanser' ? 'Most people start with the cleanser, so the serum has clean skin to work on.' : `It pairs with the ${esc(offer.title.replace(/^The /, ''))}.`}</p>${card(offer, offer.line, `Add for ${money(offer.price)}`)}` : '';
    sheetCounts(c);
    sheet.hidden = false;
    requestAnimationFrame(() => sheet.classList.add('is-on'));
    $('[data-sheet-title]', sheet).focus({ preventScroll: true });
    say(`${detail.label || 'Item'} added to bag. ${offer ? `Suggested: ${offer.title}, ${money(offer.price)}.` : ''}`);
    return true;
  }
  sheet?.addEventListener('click', (e) => {
    if (e.target.closest('[data-sheet-close]')) closeSheet();
    if (e.target.closest('[data-sheet-bag]')) { closeSheet(); drawer().open(); }
    if (e.target.closest('[data-sheet-checkout]')) { closeSheet(); checkout(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet && !sheet.hidden) closeSheet(); });

  // ---------- one handler for every "Add" an offer renders ----------
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-offer-add]');
    if (b) {
      const it = catalog.get(b.dataset.offerAdd); if (!it) return;
      b.disabled = true;
      const inSheet = !!b.closest('#added-sheet');
      b.closest('#exit-offer')?.close();
      try {
        await cart.add([{ handle: it.handle, variantId: it.variantId, qty: 1 }], { label: it.title, silent: inSheet });
        downsell = null;
        if (inSheet) { const c = await cart.get(); $('[data-sheet-body]', sheet).innerHTML = `<p class="sheet__lead">${icon('check')} ${esc(it.title)} added too.</p>`; sheetCounts(c); say(`${it.title} added to bag.`); }
      } finally { b.disabled = false; }
    }
    if (e.target.closest('[data-downsell-x]')) { downsell = null; drawer().render(last); say('Suggestion dismissed'); }
  });

  // removal → offer the smaller size once
  function onRemove(l) {
    if (isGift(l)) { ss.set('dt-gift-declined', '1'); return; }
    const src = catalog.get(l.handle);
    const h = src?.downsell || (src?.price > 30 ? cfg.trialHandle : '');
    const it = h && h !== l.handle ? catalog.get(h) : null;
    downsell = it && it.available !== false ? { from: src?.includes?.length ? `the full ${src.title.replace(/^The /, '').toLowerCase()}` : 'a full size', item: it } : null;
    if (downsell) say(`Removed. A smaller option: ${it.title}, ${money(it.price)}.`);
  }

  // ---------- code hold timer: ticks the visible clock, announces only milestones ----------
  let announced = new Set();
  setInterval(() => {
    const a = hold.active();
    document.querySelectorAll('[data-hold-t]').forEach((el) => { el.textContent = mmss(hold.left()); });
    if (!a) {
      const s = ls.get(HOLD);
      if (s && !s.ended) { hold.end(); say(`Your first-order code has ended. Shipping is still free over ${money(cfg.freeShipping)}.`); cart.setDiscount?.('').then(() => cart.refresh?.()); }
      return;
    }
    const m = Math.ceil(hold.left() / 60000);
    if ((m === 5 || m === 1) && !announced.has(m)) { announced.add(m); say(`${m} minute${m > 1 ? 's' : ''} left on your first-order code.`); }
  }, 1000);

  // ---------- exit intent: desktop only, once per session, on product and cart ----------
  function exitIntent(onPage) {
    const dlg = $('#exit-offer');
    if (!dlg || !cfg.exit?.enabled || !hold.enabled) return;
    const desktop = matchMedia('(min-width: 1024px) and (pointer: fine) and (hover: hover)');
    const armedAt = Date.now() + 5000;
    const ok = () => desktop.matches && Date.now() > armedAt && !ss.get('dt-exit') && !ls.get(HOLD) && (onPage() || $('#cart-drawer')?.open) && !$('#checkout-dialog')?.open;
    document.addEventListener('mouseout', (e) => {
      if (e.relatedTarget || e.clientY > 0 || !ok()) return;
      ss.set('dt-exit', '1');
      dlg.showModal();
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-exit-close]')) dlg.close(); });
    const form = $('[data-exit-form]', dlg);
    form?.addEventListener('submit', async (e) => {
      if (form.dataset.native === 'true') { ss.set('dt-exit-claim', '1'); return; } // theme: real Shopify customer form posts, we claim on return
      e.preventDefault();
      const i = $('input[type=email]', form); const help = $('[data-exit-help]', form);
      if (!i.checkValidity()) { i.setAttribute('aria-invalid', 'true'); help.textContent = 'That email looks incomplete. Try name@domain.com.'; i.focus(); return; }
      i.removeAttribute('aria-invalid');
      await claim();
      form.hidden = true; const done = $('[data-exit-done]', dlg); done.hidden = false; done.focus();
    });
    $('[data-exit-done]', dlg)?.setAttribute('tabindex', '-1');
  }
  async function claim() {
    const s = hold.claim();
    try { await cart.setDiscount?.(s.code); } catch { /* the code still applies at checkout via the URL */ }
    await cart.refresh?.();
    say(`Code ${s.code} applied. Held for ${cfg.firstOrder.holdMinutes} minutes.`);
  }

  // ---------- recently viewed ----------
  function recent(currentHandle, el) {
    const list = (ls.get(RECENT) || []).filter((h) => h !== currentHandle);
    ls.set(RECENT, [currentHandle, ...list].slice(0, 8));
    if (!el) return;
    const items = list.map((h) => catalog.get(h)).filter((p) => p && !(p.tags || []).includes('gift')).slice(0, 4);
    if (!items.length) { el.hidden = true; return; }
    el.hidden = false;
    $('[data-recent-list]', el).innerHTML = items.map((p) => `<li><a class="recent__card" href="${p.url}"><span class="recent__img">${p.thumb}</span><span class="recent__t">${esc(p.title)}</span><span class="recent__p">${money(p.price)}</span></a></li>`).join('');
  }

  return {
    hold, isGift, spend, progress, extras, totals, onRemove, claim, exitIntent, recent,
    // the sheet's 'View bag (n)' follows the bag, so it agrees with the header badge once the free gift lands
    onRender(c) { last = c; if (sheet && !sheet.hidden) sheetCounts(c); },
    onChange(detail) { if (!detail.silent) syncGift(detail.cart); },
    onAdded(detail) { downsell = null; giftNote = ''; return detail.source === 'pdp' ? showSheet(detail, detail.cart) : false; },
  };
}
