// Cart adapters. The UI only talks to `cart` and listens for `cart:change`.
// - staticCart: localStorage, used by the GitHub Pages storefront
// - shopifyCart: the Shopify AJAX Cart API (/cart/add.js, /cart/change.js, /cart/update.js)

import { byHandle } from './data.js';

const emit = (c, detail = {}) => document.dispatchEvent(new CustomEvent('cart:change', { detail: { cart: c, ...detail } }));

// pricing: { giftHandle, giftAt, discountAt, discountPct, code: () => ({ code, pct } | null) }
// mirrors what Shopify does with an automatic gift discount, an automatic % tier and a code.
export function staticCart(pricing = {}) {
  const KEY = 'dt-cart-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { items: [], note: '', gift: false }; } catch { return { items: [], note: '', gift: false }; } };
  let state = load();
  const save = () => { localStorage.setItem(KEY, JSON.stringify(state)); };
  const view = () => {
    const isGift = (l) => l.handle === pricing.giftHandle;
    const vOf = (l) => byHandle[l.handle].variants.find((x) => x.id === l.variantId) || byHandle[l.handle].variants[0];
    const spend = state.items.filter((l) => !isGift(l)).reduce((a, l) => a + (l.plan ? vOf(l).price * 0.9 : vOf(l).price) * l.qty, 0);
    const items = state.items.map((l) => {
      const p = byHandle[l.handle];
      const v = vOf(l);
      const free = isGift(l) && spend >= pricing.giftAt;
      const unit = free ? 0 : l.plan ? +(v.price * 0.9).toFixed(2) : v.price;
      return { ...l, includes: p.includes ? p.includes.map((h) => byHandle[h].title.replace(' Fluid', '')).join(' · ') : '', title: p.title, variantTitle: p.variants.length > 1 ? v.title : '', unit, gift: isGift(l), compareUnit: free || l.plan ? v.price : v.compareAt, line: +(unit * l.qty).toFixed(2), product: p, url: `product.html?handle=${p.handle}` };
    });
    const subtotal = +items.reduce((a, l) => a + l.line, 0).toFixed(2);
    const count = items.reduce((a, l) => a + l.qty, 0);
    const discounts = [];
    const code = pricing.code?.();
    if (pricing.discountAt && spend >= pricing.discountAt) discounts.push({ title: `${pricing.discountPct}% off orders over $${pricing.discountAt}`, amount: +(spend * pricing.discountPct / 100).toFixed(2) });
    else if (code && items.length) discounts.push({ title: `${code.code} · ${code.pct}% off your first order`, amount: +(spend * code.pct / 100).toFixed(2) });
    const total = +(subtotal - discounts.reduce((a, d) => a + d.amount, 0)).toFixed(2);
    return { items, subtotal, discounts, total, count, note: state.note, gift: state.gift };
  };
  return {
    get: async () => view(),
    async add(lines, meta = {}) {
      for (const { handle, variantId, qty = 1, plan = null } of lines) {
        const p = byHandle[handle];
        const vid = variantId || p.variants[0].id;
        const key = `${vid}${plan ? `:${plan}` : ''}`;
        const ex = state.items.find((l) => l.key === key);
        if (ex) ex.qty += qty; else state.items.push({ key, handle, variantId: vid, qty, plan });
      }
      save(); const c = view(); emit(c, { added: lines, ...meta }); return c;
    },
    async setQty(key, qty, meta = {}) {
      state.items = state.items.map((l) => (l.key === key ? { ...l, qty } : l)).filter((l) => l.qty > 0);
      save(); const c = view(); emit(c, meta); return c;
    },
    async setGift(gift, note) { state.gift = gift; state.note = note; save(); return view(); },
    async setDiscount() { /* the static cart reads the held code through pricing.code() */ },
    async refresh() { const c = view(); emit(c, { silent: true }); return c; },
  };
}

export function shopifyCart(root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/') {
  const j = (r) => { if (!r.ok) return r.json().then((e) => { throw new Error(e.description || 'Cart error'); }); return r.json(); };
  const norm = (c) => ({
    items: c.items.map((i) => ({
      key: i.key, handle: i.handle, variantId: i.variant_id, qty: i.quantity,
      title: i.product_title, variantTitle: i.variant_title && i.variant_title !== 'Default Title' ? i.variant_title : '',
      unit: i.final_price / 100, compareUnit: i.original_price > i.final_price ? i.original_price / 100 : null,
      line: i.final_line_price / 100, image: i.image, url: i.url, gift: !!(i.properties && i.properties._gift),
      plan: i.selling_plan_allocation ? i.selling_plan_allocation.selling_plan.name : null,
    })),
    subtotal: c.items_subtotal_price / 100, total: c.total_price / 100, count: c.item_count, note: c.note || '', gift: !!(c.attributes && c.attributes.gift === 'yes'),
    discounts: (c.cart_level_discount_applications || []).map((d) => ({ title: d.title, amount: d.total_allocated_amount / 100 })),
  });
  const post = (url, body) => fetch(root + url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }).then(j);
  return {
    get: () => fetch(`${root}cart.js`).then(j).then(norm),
    async add(lines, meta = {}) {
      // lines: [{ variantId (numeric), qty, plan (selling_plan id) }]
      await post('cart/add.js', { items: lines.map((l) => ({ id: l.variantId, quantity: l.qty || 1, ...(l.plan ? { selling_plan: l.plan } : {}), ...(l.properties ? { properties: l.properties } : {}) })) });
      const c = norm(await fetch(`${root}cart.js`).then(j)); emit(c, { added: lines, ...meta }); return c;
    },
    async setQty(key, qty, meta = {}) { const c = norm(await post('cart/change.js', { id: key, quantity: qty })); emit(c, meta); return c; },
    async setGift(gift, note) { return norm(await post('cart/update.js', { note, attributes: { gift: gift ? 'yes' : 'no' } })); },
    // Cart AJAX API discount codes (an empty string removes them); checkout also gets ?discount= as a fallback
    async setDiscount(code) { return norm(await post('cart/update.js', { discount: code })); },
    async refresh() { const c = norm(await fetch(`${root}cart.js`).then(j)); emit(c, { silent: true }); return c; },
  };
}
