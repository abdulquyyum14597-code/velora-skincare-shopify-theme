const Ie = {
  bag: '<path d="M5.5 8.5h13l-1 11.2a1.5 1.5 0 0 1-1.5 1.3H8a1.5 1.5 0 0 1-1.5-1.3l-1-11.2Z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m15.5 15.5 4 4"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
  close: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  minus: '<path d="M6 12h12"/>',
  arrow: '<path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5"/>',
  arrowL: '<path d="M19 12H5M10.5 6.5 5 12l5.5 5.5"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
  truck: '<path d="M3.5 6.5h10v10h-10z"/><path d="M13.5 10h3.8l3.2 3.4v3.1h-7"/><circle cx="7.5" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
  refresh: '<path d="M19 8.5A7.5 7.5 0 0 0 5.6 7"/><path d="M5 4v3.5h3.5"/><path d="M5 15.5A7.5 7.5 0 0 0 18.4 17"/><path d="M19 20v-3.5h-3.5"/>',
  gift: '<path d="M4.5 10h15v10h-15z"/><path d="M3.5 7h17v3h-17zM12 7v13"/><path d="M12 7c-1.5-3-5-3.2-5-1.2S10 7 12 7Zm0 0c1.5-3 5-3.2 5-1.2S14 7 12 7Z"/>',
  bottle: '<path d="M9.5 3h5v3l1.5 2v11.5a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 19.5V8l1.5-2V3Z"/><path d="M8 11.5h8"/>',
  check: '<path d="m5.5 12.5 4 4 9-9"/>',
  return: '<path d="M8.5 7.5 5 11l3.5 3.5"/><path d="M5 11h9.5a4.5 4.5 0 0 1 0 9H11"/>',
  sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  moon: '<path d="M18.5 14.5A7 7 0 0 1 9.5 5.5a7 7 0 1 0 9 9Z"/>',
  star: '<path d="m12 4 2.3 4.9 5.2.6-3.9 3.6 1.1 5.2L12 15.6l-4.7 2.7 1.1-5.2-3.9-3.6 5.2-.6L12 4Z"/>',
  shield: '<path d="M12 3.5 5.5 6v5.5c0 4.2 2.7 7.4 6.5 9 3.8-1.6 6.5-4.8 6.5-9V6L12 3.5Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  play: '<path d="M8 5.5v13l10-6.5-10-6.5Z"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  rotate: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v3.8h3.8"/>'
}, ae = (e, t = "") => `<svg class="ic ${t}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${Ie[e]}</svg>`;
function _(e) {
  return String(e).replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]);
}
const de = () => matchMedia("(prefers-reduced-motion: reduce)").matches, A = (e, t = document) => t.querySelector(e), Z = (e, t = document) => [...t.querySelectorAll(e)], j = (e) => `$${e.toFixed(2).replace(/\.00$/, "")}`;
function Fe() {
  const e = A(".announce");
  if (!e) return;
  const t = Z(".announce__item", e);
  if (t.length < 2 || de()) {
    e.classList.add("is-static");
    return;
  }
  let a = 0, n = !1, r;
  const s = A(".announce__pause", e);
  return r = setInterval(() => {
    n || document.hidden || (t[a].classList.remove("is-on"), a = (a + 1) % t.length, t[a].classList.add("is-on"));
  }, 5e3), e.addEventListener("mouseenter", () => n = !0), e.addEventListener("mouseleave", () => n = s?.getAttribute("aria-pressed") === "true"), e.addEventListener("focusin", () => n = !0), s?.addEventListener("click", () => {
    const u = s.getAttribute("aria-pressed") !== "true";
    s.setAttribute("aria-pressed", u), n = u, s.innerHTML = ae(u ? "play" : "pause"), s.setAttribute("aria-label", u ? "Play announcements" : "Pause announcements");
  }), () => clearInterval(r);
}
const Q = /* @__PURE__ */ new Set();
let ye = null, ge = 0, ne = null;
const Re = (e, t, a, n) => {
  const r = Math.abs(n) >= Math.abs(a);
  for (let s = e; s && s !== t.parentElement; s = s.parentElement) {
    if (!(s instanceof Element)) continue;
    const d = getComputedStyle(s);
    if (r) {
      if (/(auto|scroll)/.test(d.overflowY) && s.scrollHeight > s.clientHeight + 1 && (n > 0 ? s.scrollTop > 0 : s.scrollTop + s.clientHeight < s.scrollHeight - 1)) return !0;
    } else if (/(auto|scroll)/.test(d.overflowX) && s.scrollWidth > s.clientWidth + 1 && (a > 0 ? s.scrollLeft > 0 : s.scrollLeft + s.clientWidth < s.scrollWidth - 1)) return !0;
  }
  return !1;
}, Me = (e) => {
  const t = e.touches[0];
  ne = t ? [t.clientX, t.clientY] : null;
}, _e = (e) => {
  if (e.touches.length > 1 || !ne) return;
  const t = e.touches[0], a = t.clientX - ne[0], n = t.clientY - ne[1];
  ne = [t.clientX, t.clientY];
  const r = [...Q].find((s) => s.contains(e.target));
  r && Re(e.target, r, a, n) || e.cancelable && e.preventDefault();
};
function ve(e) {
  if (!e || Q.has(e) || (Q.add(e), Q.size > 1)) return;
  const t = document.documentElement;
  ge = scrollY, t.style.setProperty("--lock-gap", `${Math.max(0, innerWidth - t.clientWidth)}px`), t.classList.add("is-locked"), ye?.stop(), addEventListener("touchstart", Me, { passive: !0 }), addEventListener("touchmove", _e, { passive: !1 });
}
function be(e) {
  !Q.delete(e) || Q.size || (document.documentElement.classList.remove("is-locked"), removeEventListener("touchstart", Me), removeEventListener("touchmove", _e), ne = null, Math.abs(scrollY - ge) > 1 && scrollTo(0, ge), ye?.start());
}
function Oe(e = document) {
  const t = (n) => {
    let r = n.open;
    try {
      r = n.matches(":modal");
    } catch {
    }
    r ? ve(n) : be(n);
  }, a = new MutationObserver((n) => n.forEach((r) => t(r.target)));
  Z("dialog", e).forEach((n) => {
    n.setAttribute("data-lenis-prevent", ""), a.observe(n, { attributes: !0, attributeFilter: ["open"] }), n.open && t(n);
  });
}
function ze() {
  const e = A(".site-header"), t = A(".menu-btn"), a = A("#site-nav"), n = matchMedia("(max-width: 899px)"), r = () => t?.getAttribute("aria-expanded") === "true", s = (d) => {
    !t || !a || (t.setAttribute("aria-expanded", d), d && a.style.setProperty("--nav-top", `${Math.max(0, Math.round(e?.getBoundingClientRect().bottom ?? 0))}px`), a.classList.toggle("is-open", d), a.toggleAttribute("data-lenis-prevent", d), document.body.classList.toggle("menu-open", d), d ? ve(a) : be(a), d && a.querySelectorAll("img[data-src]").forEach((u) => {
      u.src = u.dataset.src, u.removeAttribute("data-src");
    }));
  };
  t?.addEventListener("click", () => s(!r())), a?.addEventListener("click", (d) => {
    d.target.closest("a") && r() && s(!1);
  }), document.addEventListener("keydown", (d) => {
    d.key === "Escape" && r() && (s(!1), t.focus());
  }), n.addEventListener?.("change", () => {
    !n.matches && r() && s(!1);
  }), addEventListener("scroll", () => {
    const d = scrollY;
    e?.classList.toggle("is-scrolled", d > 8);
  }, { passive: !0 });
}
async function Be() {
  if (de() || matchMedia("(pointer: coarse)").matches) return null;
  const { default: e } = await import("./dew-lenis.js"), t = new e({ lerp: 0.1, smoothWheel: !0 });
  ye = t, Q.size && t.stop();
  const a = (n) => {
    t.raf(n), requestAnimationFrame(a);
  };
  return requestAnimationFrame(a), Z('a[href^="#"]').forEach((n) => n.addEventListener("click", (r) => {
    const s = n.getAttribute("href");
    s.length > 1 && A(s) && (r.preventDefault(), t.scrollTo(s, { offset: -72 }), A(s).setAttribute("tabindex", "-1"), A(s).focus({ preventScroll: !0 }));
  })), t;
}
function He(e, t = {}) {
  const a = A("#cart-drawer"), n = t.freeShipping ?? 60, r = t.thumb || (() => ""), s = t.estimate || (() => null), d = Z("[data-cart-count]");
  let u = null;
  const h = () => {
    a.open || (u = document.activeElement, a.showModal(), ve(a));
  }, m = () => {
    a.classList.add("is-closing"), setTimeout(() => {
      a.close(), a.classList.remove("is-closing"), be(a), u && u.isConnected && u !== document.body && u.focus({ preventScroll: !0 }), u = null;
    }, de() ? 0 : 220);
  };
  Z("[data-open-cart]").forEach((g) => g.addEventListener("click", ($) => {
    $.preventDefault(), h();
  })), a.addEventListener("click", (g) => {
    (g.target === a || g.target.closest("[data-close-cart]")) && m();
  }), a.addEventListener("cancel", (g) => {
    g.preventDefault(), m();
  });
  const S = A(".drawer__body", a), l = A(".drawer__foot", a), p = A(".drawer__live", a);
  let C = null;
  function y(g) {
    C = g, t.onRender?.(g), d.forEach((c) => {
      c.textContent = g.count, c.hidden = g.count === 0;
    }), Z("[data-cart-label]").forEach((c) => c.setAttribute("aria-label", `Cart, ${g.count} item${g.count === 1 ? "" : "s"}`));
    const $ = A(".tiers", a);
    if ($ && t.progress) $.innerHTML = t.progress(g);
    else if (A(".ship-bar", a)) {
      const c = Math.max(0, n - g.subtotal), k = Math.min(100, g.subtotal / n * 100);
      A(".ship-bar__msg", a).innerHTML = g.count === 0 ? `Free shipping on orders over ${j(n)}` : c > 0 ? `You're <strong>${j(c)}</strong> from free shipping` : "<strong>Free shipping unlocked.</strong> Nice.", A(".ship-bar__fill", a).style.transform = `scaleX(${k / 100})`, A(".ship-bar", a).setAttribute("aria-valuenow", Math.round(k));
    }
    if (!g.items.length) {
      S.innerHTML = `<div class="drawer__empty">
        <svg viewBox="0 0 120 140" width="96" aria-hidden="true" fill="none" stroke="#3B2A24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="50" y="8" width="20" height="40" rx="10"/><rect x="44" y="44" width="32" height="18" rx="3"/><path d="M48 62v8c0 4-22 8-22 22v38a6 6 0 0 0 6 6h56a6 6 0 0 0 6-6V92c0-14-22-18-22-22v-8"/><path d="M60 96c-4 5-6 8-6 11a6 6 0 0 0 12 0c0-3-2-6-6-11Z" stroke="#6E1F2B"/></svg>
        <p class="h4">Your bag is empty.</p><p class="muted">Skin that's had enough usually starts with the serum.</p>
        <a class="btn btn--primary" href="${t.shopUrl || "shop.html"}">Shop all six</a><a class="link" href="${t.quizUrl || "quiz.html"}">Or take the 2-minute skin quiz</a></div>`, l.hidden = !0;
      return;
    }
    l.hidden = !1, S.innerHTML = `<ul class="lines" role="list">${g.items.map((c) => c.gift ? `
      <li class="line line--gift" data-key="${_(c.key)}">
        <span class="line__img" aria-hidden="true">${r(c)}</span>
        <div class="line__info"><span class="line__title">${_(c.title)}</span><p class="line__meta">Gift with your order</p></div>
        <div class="line__price">${c.compareUnit ? `<s>${j(c.compareUnit)}</s>` : ""}<span>${c.unit === 0 ? "Free" : j(c.line)}</span>
          <button type="button" class="link link--small" data-remove aria-label="Remove the free ${_(c.title)}">No thanks</button></div>
      </li>` : `
      <li class="line" data-key="${_(c.key)}">
        <a class="line__img" href="${c.url}" tabindex="-1" aria-hidden="true">${r(c)}</a>
        <div class="line__info">
          <a class="line__title" href="${c.url}">${_(c.title)}</a>
          ${c.includes ? `<p class="line__incl">${_(c.includes)}</p>` : ""}
          <p class="line__meta">${[c.variantTitle, c.plan ? typeof c.plan == "number" ? `Every ${c.plan} weeks, save 10%` : _(c.plan) : ""].filter(Boolean).join(" · ") || "&nbsp;"}</p>
          <div class="stepper" role="group" aria-label="Quantity for ${_(c.title)}">
            <button type="button" class="stepper__btn" data-q="-1" aria-label="Remove one ${_(c.title)}">${ae("minus")}</button>
            <output class="stepper__val" aria-live="polite">${c.qty}</output>
            <button type="button" class="stepper__btn" data-q="1" aria-label="Add one more ${_(c.title)}">${ae("plus")}</button>
          </div>
        </div>
        <div class="line__price">${c.compareUnit ? `<s>${j(c.compareUnit * c.qty)}</s>` : ""}<span>${j(c.line)}</span>
          <button type="button" class="link link--small" data-remove>Remove</button></div>
      </li>`).join("")}</ul>${t.extras ? t.extras(g) : t.upsell ? t.upsell(g) : ""}`;
    const O = A(".drawer__totals", a);
    O && t.totals ? O.innerHTML = t.totals(g) : A(".drawer__subtotal", a).textContent = j(g.subtotal);
    const F = s();
    A(".drawer__eta", a).innerHTML = F ? `${ae("truck")}<span>Arrives by <strong>${F.arrive}</strong>${F.minsLeft != null ? ` if you order in ${F.left}` : ""}</span>` : "";
    const V = A("#gift", a), B = A("#gift-note", a);
    V.checked = g.gift, B.value = g.note, A(".gift__note", a).hidden = !g.gift;
  }
  S.addEventListener("click", async (g) => {
    const $ = g.target.closest("[data-upsell]");
    if ($) {
      $.disabled = !0, await e.add([{ handle: $.dataset.upsell, variantId: $.dataset.variant ? +$.dataset.variant : void 0 }], { label: $.dataset.label });
      return;
    }
    const O = g.target.closest(".line");
    if (!O) return;
    const F = O.dataset.key, V = C?.items.find((P) => String(P.key) === F), B = g.target.closest("[data-q]"), c = +(A(".stepper__val", O)?.textContent || 0), k = g.target.closest("[data-remove]") || B && c + +B.dataset.q <= 0;
    k && V && t.onRemove?.(V), B && !k && (await e.setQty(F, Math.max(0, c + +B.dataset.q)), p.textContent = `Quantity updated to ${Math.max(0, c + +B.dataset.q)}`), k && (await e.setQty(F, 0), A(".downsell", a) || (p.textContent = "Item removed from bag"), (A(".downsell button", a) || A(".line .stepper__btn", a) || A("[data-close-cart]", a))?.focus());
  });
  const L = A("#gift", a), q = A("#gift-note", a);
  return L?.addEventListener("change", () => {
    A(".gift__note", a).hidden = !L.checked, e.setGift(L.checked, q.value);
  }), q?.addEventListener("change", () => e.setGift(L.checked, q.value)), document.addEventListener("cart:change", (g) => {
    const $ = g.detail;
    if ($.added && !$.silent && t.onAdded?.($)) {
      y($.cart), t.onChange?.($);
      return;
    }
    y($.cart), $.added && !$.silent && (h(), p.textContent = `${$.label || "Item"} added to bag. Subtotal ${j($.cart.subtotal)}.`), t.onChange?.($);
  }), e.get().then(y), { open: h, close: m, render: (g) => y(g || C) };
}
function Ue(e = document) {
  Z("details.acc", e).forEach((t) => {
    A("summary", t).addEventListener("click", (n) => {
      if (de()) return;
      n.preventDefault();
      const r = A(".acc__body", t);
      if (t.open) {
        const s = r.offsetHeight;
        r.animate([{ height: `${s}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 220, easing: "cubic-bezier(.2,.7,.2,1)" }).onfinish = () => t.open = !1;
      } else {
        t.open = !0;
        const s = r.offsetHeight;
        r.animate([{ height: "0px", opacity: 0 }, { height: `${s}px`, opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)" });
      }
    });
  });
}
const Ne = /* @__PURE__ */ JSON.parse('{"shop":{"name":"Dew Theory","freeShippingThreshold":{"amount":"60.00","currencyCode":"USD"},"offers":{"giftHandle":"overnight-mask-mini","giftAt":90,"discountAt":150,"discountPct":15,"firstOrder":{"code":"DEW10","pct":10,"holdMinutes":15},"gapHandles":["ceramide-serum-travel","seven-day-kit","oat-milk-cleanser","spf-40-fluid","overnight-mask"],"trialHandle":"seven-day-kit","cutoff":{"hour":14,"tz":"America/New_York","transitDays":3,"holidays":["2026-11-26","2026-12-25","2027-01-01","2027-01-18","2027-02-15","2027-05-31","2027-07-05","2027-09-06","2027-11-25","2027-12-24"]},"lowStock":30}},"products":{"edges":[{"node":{"id":"gid://shopify/Product/7001","handle":"oat-milk-cleanser","title":"Oat Milk Cleanser","productType":"Cleanser","vendor":"Dew Theory","tags":["step:1","AM","PM","concern:breakouts","concern:redness","fragrance-free"],"tagline":"A low-foam gel-cream that lifts sunscreen and leaves the barrier where it was.","descriptionHtml":"<p>Most cleansers get skin clean by stripping it. This one stops at clean. A pH 5.5 gel-cream with 2% colloidal oat and glycerin that rinses off without the squeak, so the next two steps have something to work with.</p><p>Massage onto dry or damp skin for 30 seconds, rinse with lukewarm water. Takes off mineral SPF in one pass; for heavy makeup, go twice.</p>","metafields":{"step":1,"stepName":"Cleanse","shape":"tube","tint":"#B9C3AE","tintName":"Sage","size":"150 ml / 5 fl oz","keyIngredients":["2% colloidal oat","Glycerin","pH 5.5"],"concerns":["breakouts","redness"],"when":["AM","PM"],"howToUse":"Massage a coin-sized amount onto dry or damp skin for 30 seconds. Rinse with lukewarm water and pat dry. Follow with Ceramide Serum.","inci":"Aqua (Water), Glycerin, Coco-Glucoside, Avena Sativa (Oat) Kernel Flour, Caprylic/Capric Triglyceride, Sodium Lauroyl Glutamate, Betaine, Panthenol, Allantoin, Xanthan Gum, Citric Acid, Sodium Benzoate, Potassium Sorbate.","clinical":"After 2 weeks, 91% said their skin did not feel tight after rinsing (in-use study, 42 participants).","rating":4.8,"reviewCount":812,"downsell":"seven-day-kit","postAdd":["ceramide-serum","spf-40-fluid"],"bundle":"the-routine","complements":["ceramide-serum","barrier-cream","spf-40-fluid"]},"priceRange":{"minVariantPrice":{"amount":"28.00","currencyCode":"USD"}},"variants":{"edges":[{"node":{"id":"gid://shopify/ProductVariant/70011","sku":"DT-CLN-150","title":"150 ml","price":{"amount":"28.00","currencyCode":"USD"},"compareAtPrice":null,"availableForSale":true,"quantityAvailable":340}}]}}},{"node":{"id":"gid://shopify/Product/7002","handle":"ceramide-serum","title":"Ceramide Serum","productType":"Serum","vendor":"Dew Theory","tags":["step:2","AM","PM","concern:redness","concern:tightness","concern:breakouts","concern:dullness","fragrance-free","hero","bestseller"],"tagline":"Three ceramides in the ratio skin makes them, plus 4% niacinamide to calm what’s already red.","descriptionHtml":"<p>The barrier is bricks and mortar: skin cells, and the lipids between them. When the mortar runs low, water gets out and irritants get in. That is the tight, hot, stings-when-you-apply-anything feeling.</p><p>This serum puts the mortar back. Ceramides NP, AP and EOP with cholesterol and fatty acids in a 3:1:1 ratio, the same proportion your skin uses, carried in a watery gel that disappears in about a minute. 4% niacinamide calms visible redness and nudges skin to make more of its own ceramides.</p>","metafields":{"step":2,"stepName":"Repair","shape":"dropper","tint":"#B7C6CF","tintName":"Mist","size":"30 ml / 1 fl oz","keyIngredients":["3% ceramide complex","4% niacinamide","Cholesterol"],"concerns":["redness","tightness","breakouts","dullness"],"when":["AM","PM"],"howToUse":"After cleansing, press 4 to 5 drops into damp skin. AM and PM. Follow with Barrier Cream at night or SPF 40 Fluid in the morning.","inci":"Aqua (Water), Glycerin, Niacinamide, Propanediol, Ceramide NP, Ceramide AP, Ceramide EOP, Phytosphingosine, Cholesterol, Linoleic Acid, Sodium Lauroyl Lactylate, Carbomer, Panthenol, Hydroxyacetophenone, Xanthan Gum, Caprylyl Glycol, Sodium Hydroxide.","clinical":"After 28 days, water loss through the skin fell 31% and 88% saw less visible redness (independent in-use study, 42 participants, measured by Tewameter).","rating":4.9,"reviewCount":1406,"downsell":"ceramide-serum-travel","postAdd":["oat-milk-cleanser","barrier-cream","spf-40-fluid"],"bundle":"repair-duo","complements":["oat-milk-cleanser","barrier-cream","spf-40-fluid"]},"priceRange":{"minVariantPrice":{"amount":"46.00","currencyCode":"USD"}},"variants":{"edges":[{"node":{"id":"gid://shopify/ProductVariant/70021","sku":"DT-SER-30","title":"30 ml","price":{"amount":"46.00","currencyCode":"USD"},"compareAtPrice":null,"availableForSale":true,"quantityAvailable":212}},{"node":{"id":"gid://shopify/ProductVariant/70022","sku":"DT-SER-50","title":"50 ml","price":{"amount":"68.00","currencyCode":"USD"},"compareAtPrice":null,"availableForSale":true,"quantityAvailable":96}},{"node":{"id":"gid://shopify/ProductVariant/70023","sku":"DT-SER-30X2","title":"2 × 30 ml","price":{"amount":"82.00","currencyCode":"USD"},"compareAtPrice":{"amount":"92.00","currencyCode":"USD"},"availableForSale":true,"quantityAvailable":60}}]}}},{"node":{"id":"gid://shopify/Product/7003","handle":"barrier-cream","title":"Barrier Cream","productType":"Moisturiser","vendor":"Dew Theory","tags":["step:3","PM","concern:tightness","concern:redness","fragrance-free"],"tagline":"A cushiony cream with 8% squalane and 5% panthenol. Seals the serum in, no film.","descriptionHtml":"<p>The last step at night. Squalane matches the oil your skin already makes, so it sinks in instead of sitting on top. Panthenol pulls water in and holds it there until morning. Shea butter does the cushioning.</p><p>It is rich enough for skin that flakes around the nose in January and light enough that combination skin keeps using it in July.</p>","metafields":{"step":3,"stepName":"Seal","shape":"jar","tint":"#D9C7AE","tintName":"Sand","size":"50 ml / 1.7 fl oz","keyIngredients":["8% squalane","5% panthenol","Shea butter"],"concerns":["tightness","redness"],"when":["PM"],"howToUse":"Warm a pea-sized amount between fingertips and press over face and neck as the last step at night. Fine to use in the morning under SPF if your skin runs dry.","inci":"Aqua (Water), Squalane, Glycerin, Butyrospermum Parkii (Shea) Butter, Panthenol, Cetearyl Alcohol, Caprylic/Capric Triglyceride, Glyceryl Stearate, Ceramide NP, Cholesterol, Sodium Hyaluronate, Tocopherol, Xanthan Gum, Hydroxyacetophenone, Caprylyl Glycol.","clinical":"Skin hydration up 46% at 8 hours after one application (corneometer, 24 participants).","rating":4.8,"reviewCount":921,"downsell":"seven-day-kit","postAdd":["ceramide-serum","oat-milk-cleanser"],"bundle":"repair-duo","complements":["ceramide-serum","overnight-mask","oat-milk-cleanser"]},"priceRange":{"minVariantPrice":{"amount":"38.00","currencyCode":"USD"}},"variants":{"edges":[{"node":{"id":"gid://shopify/ProductVariant/70031","sku":"DT-CRM-50","title":"50 ml","price":{"amount":"38.00","currencyCode":"USD"},"compareAtPrice":null,"availableForSale":true,"quantityAvailable":280}},{"node":{"id":"gid://shopify/ProductVariant/70032","sku":"DT-CRM-100R","title":"100 ml refill pouch","price":{"amount":"64.00","currencyCode":"USD"},"compareAtPrice":null,"availableForSale":true,"quantityAvailable":74}}]}}},{"node":{"id":"gid://shopify/Product/7004","handle":"spf-40-fluid","title":"SPF 40 Fluid","productType":"Sunscreen","vendor":"Dew Theory","tags":["step:3","AM","concern:breakouts","concern:dullness","fragrance-free","back-in-stock"],"tagline":"18% zinc oxide in a fluid that dries down sheer. The morning version of step three.","descriptionHtml":"<p>Mineral sunscreen used to mean a white cast and a face that looked like it had been dusted with flour. This one is a fluid, tinted the palest apricot so it disappears on most skin tones, with zinc oxide coated so it does not drag.</p><p>Zinc is also the gentlest UV filter for skin that reacts to everything. Two finger-lengths for face and neck, every morning, after the serum.</p>","metafields":{"step":3,"stepName":"Protect","shape":"fluid","tint":"#E8BE9C","tintName":"Apricot","size":"50 ml / 1.7 fl oz","keyIngredients":["18% zinc oxide","Squalane","Broad spectrum SPF 40"],"concerns":["breakouts","dullness"],"when":["AM"],"howToUse":"Shake. Apply two finger-lengths to face and neck as the last morning step. Reapply every 2 hours outdoors and after swimming or sweating.","inci":"Active: Zinc Oxide 18%. Inactive: Aqua (Water), Caprylic/Capric Triglyceride, Squalane, Coco-Caprylate, Polyglyceryl-4 Isostearate, Glycerin, Polyhydroxystearic Acid, Silica, Iron Oxides, Tocopherol, Sodium Chloride, Hydroxyacetophenone.","clinical":"Broad spectrum SPF 40 tested to FDA method. 9 in 10 said it left no visible white cast (in-use study, 38 participants, Fitzpatrick I to VI).","rating":4.6,"reviewCount":388,"downsell":"seven-day-kit","postAdd":["ceramide-serum","oat-milk-cleanser"],"bundle":"the-routine","complements":["oat-milk-cleanser","ceramide-serum","barrier-cream"]},"priceRange":{"minVariantPrice":{"amount":"34.00","currencyCode":"USD"}},"variants":{"edges":[{"node":{"id":"gid://shopify/ProductVariant/70041","sku":"DT-SPF-50","title":"50 ml","price":{"amount":"34.00","currencyCode":"USD"},"compareAtPrice":null,"availableForSale":true,"quantityAvailable":18}}]}}},{"node":{"id":"gid://shopify/Product/7005","handle":"overnight-mask","title":"Overnight Mask","productType":"Mask","vendor":"Dew Theory","tags":["PM","concern:redness","concern:tightness","concern:dullness","fragrance-free"],"tagline":"Two nights a week, in place of the cream. 5% urea and centella for skin that’s been through it.","descriptionHtml":"<p>For the nights after a long flight, a new retinoid, or a week of radiators. A thick, cooling layer with 5% urea to soften rough patches and madecassoside from centella to settle what is red.</p><p>Use it instead of Barrier Cream two or three nights a week. Sleep in it. Rinse off whatever is left in the morning.</p>","metafields":{"step":0,"stepName":"Reset","shape":"jar","tint":"#C7BACB","tintName":"Lilac","size":"75 ml / 2.5 fl oz","keyIngredients":["5% urea","Madecassoside","Squalane"],"concerns":["redness","tightness","dullness"],"when":["PM"],"howToUse":"After the serum, smooth a generous layer over face and neck in place of Barrier Cream. Leave on overnight. Two or three nights a week.","inci":"Aqua (Water), Glycerin, Squalane, Urea, Butylene Glycol, Cetearyl Alcohol, Madecassoside, Panthenol, Allantoin, Ceramide NP, Glyceryl Stearate, Carbomer, Tromethamine, Hydroxyacetophenone, Caprylyl Glycol.","clinical":"Rough texture visibly smoother for 84% after two weeks of use three nights a week (expert grading, 30 participants).","rating":4.7,"reviewCount":261,"downsell":"seven-day-kit","postAdd":["ceramide-serum","barrier-cream"],"bundle":"","complements":["ceramide-serum","barrier-cream","oat-milk-cleanser"]},"priceRange":{"minVariantPrice":{"amount":"42.00","currencyCode":"USD"}},"variants":{"edges":[{"node":{"id":"gid://shopify/ProductVariant/70051","sku":"DT-MSK-75","title":"75 ml","price":{"amount":"42.00","currencyCode":"USD"},"compareAtPrice":null,"availableForSale":true,"quantityAvailable":130}}]}}},{"node":{"id":"gid://shopify/Product/7006","handle":"the-routine","title":"The Routine","productType":"Bundle","vendor":"Dew Theory","tags":["bundle","AM","PM","concern:redness","concern:tightness","concern:breakouts","concern:dullness","fragrance-free"],"tagline":"Cleanser, Ceramide Serum, Barrier Cream and SPF 40 Fluid. Three steps, morning and night.","descriptionHtml":"<p>The whole theory in one box: cleanse, repair, then seal at night or protect in the morning. Four full-size bottles, about ten weeks of twice-a-day use.</p><p>$146 if you buy them one at a time. $124 together.</p>","metafields":{"step":0,"stepName":"Bundle","shape":"bundle","tint":"#E9DDD3","tintName":"Clay","size":"4 full sizes","keyIngredients":["Cleanser 150 ml","Ceramide Serum 30 ml","Barrier Cream 50 ml","SPF 40 Fluid 50 ml"],"concerns":["redness","tightness","breakouts","dullness"],"when":["AM","PM"],"includes":["oat-milk-cleanser","ceramide-serum","barrier-cream","spf-40-fluid"],"howToUse":"AM: Cleanser, Serum, SPF 40 Fluid. PM: Cleanser, Serum, Barrier Cream.","inci":"See each product.","clinical":"Water loss through the skin down 31% and visible redness down for 88% at day 28 (independent in-use study, 42 participants).","rating":4.9,"reviewCount":124,"downsell":"seven-day-kit","postAdd":["overnight-mask"],"bundle":"","complements":["overnight-mask","ceramide-serum-travel"]},"priceRange":{"minVariantPrice":{"amount":"124.00","currencyCode":"USD"}},"variants":{"edges":[{"node":{"id":"gid://shopify/ProductVariant/70061","sku":"DT-RTN-4","title":"Full size set","price":{"amount":"124.00","currencyCode":"USD"},"compareAtPrice":{"amount":"146.00","currencyCode":"USD"},"availableForSale":true,"quantityAvailable":64}}]}}},{"node":{"id":"gid://shopify/Product/7007","handle":"ceramide-serum-travel","title":"Ceramide Serum Travel Size","productType":"Serum","vendor":"Dew Theory","tags":["step:2","AM","PM","concern:redness","concern:tightness","travel","new","fragrance-free"],"tagline":"The same serum in 10 ml. About two weeks of AM and PM, enough to know if your skin agrees.","descriptionHtml":"<p>Exactly the formula in the 30 ml bottle: ceramides NP, AP and EOP with cholesterol and fatty acids at 3:1:1, plus 4% niacinamide. Ten millilitres is roughly two weeks of twice-a-day use.</p><p>If it works for you, the full size costs less per millilitre. If it doesn’t, you’ve spent $16 finding out.</p>","metafields":{"step":2,"stepName":"Repair","shape":"dropper","tint":"#B7C6CF","tintName":"Mist","size":"10 ml / 0.34 fl oz","keyIngredients":["3% ceramide complex","4% niacinamide","Cholesterol"],"concerns":["redness","tightness"],"when":["AM","PM"],"howToUse":"After cleansing, press 4 to 5 drops into damp skin. AM and PM.","inci":"Aqua (Water), Glycerin, Niacinamide, Propanediol, Ceramide NP, Ceramide AP, Ceramide EOP, Phytosphingosine, Cholesterol, Linoleic Acid, Sodium Lauroyl Lactylate, Carbomer, Panthenol, Hydroxyacetophenone, Xanthan Gum, Caprylyl Glycol, Sodium Hydroxide.","clinical":"After 28 days, water loss through the skin fell 31% and 88% saw less visible redness (independent in-use study, 42 participants, measured by Tewameter).","rating":null,"reviewCount":0,"downsell":"","postAdd":["oat-milk-cleanser"],"bundle":"","complements":["oat-milk-cleanser","barrier-cream"],"label":"Ceramide Serum","heightCm":7.6},"priceRange":{"minVariantPrice":{"amount":"16.00","currencyCode":"USD"}},"variants":{"edges":[{"node":{"id":"gid://shopify/ProductVariant/70071","sku":"DT-SER-10","title":"10 ml","price":{"amount":"16.00","currencyCode":"USD"},"compareAtPrice":null,"availableForSale":true,"quantityAvailable":140}}]}}},{"node":{"id":"gid://shopify/Product/7008","handle":"seven-day-kit","title":"7-Day Trial Kit","productType":"Kit","vendor":"Dew Theory","tags":["kit","trial","AM","PM","concern:redness","concern:tightness","concern:breakouts","concern:dullness","new","fragrance-free"],"tagline":"All four steps in minis. One week to see how your skin takes the routine.","descriptionHtml":"<p>The Routine, shrunk to a week: Oat Milk Cleanser, Ceramide Serum, Barrier Cream and SPF 40 Fluid in minis, in a recycled-paper box that fits a wash bag.</p><p>Seven days won’t rebuild a barrier (that takes about 28), but it will tell you whether anything stings. Most people know by night three.</p>","metafields":{"step":0,"stepName":"Trial","shape":"bundle","mini":true,"tint":"#E9DDD3","tintName":"Clay","size":"4 minis, 7 days","keyIngredients":["Cleanser 30 ml","Ceramide Serum 5 ml","Barrier Cream 10 ml","SPF 40 Fluid 10 ml"],"concerns":["redness","tightness","breakouts","dullness"],"when":["AM","PM"],"includes":["oat-milk-cleanser","ceramide-serum","barrier-cream","spf-40-fluid"],"howToUse":"AM: Cleanser, Serum, SPF 40 Fluid. PM: Cleanser, Serum, Barrier Cream. Seven days, twice a day.","inci":"See each product.","clinical":"Same formulas as the full sizes.","rating":null,"reviewCount":0,"downsell":"","postAdd":["ceramide-serum-travel"],"bundle":"","complements":["overnight-mask","ceramide-serum-travel"],"heightCm":10.2},"priceRange":{"minVariantPrice":{"amount":"24.00","currencyCode":"USD"}},"variants":{"edges":[{"node":{"id":"gid://shopify/ProductVariant/70081","sku":"DT-KIT-7","title":"Kit","price":{"amount":"24.00","currencyCode":"USD"},"compareAtPrice":null,"availableForSale":true,"quantityAvailable":75}}]}}},{"node":{"id":"gid://shopify/Product/7009","handle":"repair-duo","title":"The Repair Duo","productType":"Bundle","vendor":"Dew Theory","tags":["bundle","duo","AM","PM","concern:redness","concern:tightness","new","fragrance-free"],"tagline":"Ceramide Serum and Barrier Cream: put the lipids back, then seal them in. $10 less together.","descriptionHtml":"<p>Steps two and three, the two that do the rebuilding. The serum restores the lipids between skin cells; the cream at night keeps the water they hold from leaving.</p><p>$84 bought one at a time. $74 together.</p>","metafields":{"step":0,"stepName":"Bundle","shape":"bundle","tint":"#E9DDD3","tintName":"Clay","size":"2 full sizes","keyIngredients":["Ceramide Serum 30 ml","Barrier Cream 50 ml"],"concerns":["redness","tightness"],"when":["AM","PM"],"includes":["ceramide-serum","barrier-cream"],"howToUse":"AM and PM: serum on damp skin. PM: Barrier Cream after the serum.","inci":"See each product.","clinical":"After 28 days, water loss through the skin fell 31% and 88% saw less visible redness (independent in-use study, 42 participants, measured by Tewameter).","rating":null,"reviewCount":0,"downsell":"ceramide-serum-travel","postAdd":["oat-milk-cleanser","spf-40-fluid"],"bundle":"","complements":["oat-milk-cleanser","spf-40-fluid","overnight-mask"]},"priceRange":{"minVariantPrice":{"amount":"74.00","currencyCode":"USD"}},"variants":{"edges":[{"node":{"id":"gid://shopify/ProductVariant/70091","sku":"DT-DUO-2","title":"Duo","price":{"amount":"74.00","currencyCode":"USD"},"compareAtPrice":{"amount":"84.00","currencyCode":"USD"},"availableForSale":true,"quantityAvailable":90}}]}}},{"node":{"id":"gid://shopify/Product/7010","handle":"overnight-mask-mini","title":"Overnight Mask Mini","productType":"Gift","vendor":"Dew Theory","tags":["gift","PM","fragrance-free"],"tagline":"A 15 ml Overnight Mask, on us when your bag passes the gift threshold.","descriptionHtml":"<p>Five or six nights of the Overnight Mask: 5% urea, madecassoside and squalane for the rough weeks.</p><p>Not sold on its own. It’s added to your bag automatically once your order passes the gift threshold.</p>","metafields":{"step":0,"stepName":"Gift","shape":"jar","tint":"#C7BACB","tintName":"Lilac","size":"15 ml / 0.5 fl oz","keyIngredients":["5% urea","Madecassoside","Squalane"],"concerns":["redness","tightness","dullness"],"when":["PM"],"howToUse":"After the serum, smooth a generous layer over face and neck in place of Barrier Cream. Leave on overnight. Two or three nights a week.","inci":"Aqua (Water), Glycerin, Squalane, Urea, Butylene Glycol, Cetearyl Alcohol, Madecassoside, Panthenol, Allantoin, Ceramide NP, Glyceryl Stearate, Carbomer, Tromethamine, Hydroxyacetophenone, Caprylyl Glycol.","clinical":"Rough texture visibly smoother for 84% after two weeks of use three nights a week (expert grading, 30 participants).","rating":null,"reviewCount":0,"downsell":"","postAdd":[],"bundle":"","complements":[],"heightCm":4.2,"label":"Overnight Mask"},"priceRange":{"minVariantPrice":{"amount":"14.00","currencyCode":"USD"}},"variants":{"edges":[{"node":{"id":"gid://shopify/ProductVariant/70101","sku":"DT-MSK-15","title":"Mini","price":{"amount":"14.00","currencyCode":"USD"},"compareAtPrice":null,"availableForSale":true,"quantityAvailable":400}}]}}}]}}'), we = {
  data: Ne
}, xe = { hour: 14, tz: "America/New_York", transitDays: 3, holidays: [] };
let te = { ...xe };
function Ee(e = {}) {
  te = { ...xe, ...Object.fromEntries(Object.entries(e).filter(([, t]) => t != null && t !== "")) };
}
function Ge(e, t) {
  const a = new Intl.DateTimeFormat("en-US", { timeZone: t, hour: "numeric", minute: "numeric", hour12: !1, year: "numeric", month: "numeric", day: "numeric" }), n = Object.fromEntries(a.formatToParts(e).map((r) => [r.type, r.value]));
  return { h: +n.hour % 24, m: +n.minute, y: +n.year, mo: +n.month, d: +n.day };
}
const Ve = (e) => `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
function je(e = /* @__PURE__ */ new Date()) {
  const { hour: t, tz: a } = te, n = +te.transitDays, r = new Set((Array.isArray(te.holidays) ? te.holidays : String(te.holidays).split(/[\s,]+/)).filter(Boolean)), s = (y) => [0, 6].includes(y.getDay()) || r.has(Ve(y)), d = Ge(e, a), u = new Date(d.y, d.mo - 1, d.d, 12), h = (y) => {
    do
      y.setDate(y.getDate() + 1);
    while (s(y));
    return y;
  }, m = !s(u) && d.h < +t, S = new Date(u);
  m || h(S);
  const l = new Date(S);
  for (let y = 0; y < n; y++) h(l);
  const p = m ? (+t - d.h) * 60 - d.m : null, C = (y) => y.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return { arrive: C(l), ship: C(S), minsLeft: p, shipsToday: m };
}
const We = (e) => e >= 60 ? `${Math.floor(e / 60)}h ${String(e % 60).padStart(2, "0")}m` : `${e}m`, Te = we.data.products.edges.map(({ node: e }) => ({
  id: e.id,
  handle: e.handle,
  title: e.title,
  type: e.productType,
  tags: e.tags,
  tagline: e.tagline,
  html: e.descriptionHtml,
  ...e.metafields,
  price: +e.priceRange.minVariantPrice.amount,
  variants: e.variants.edges.map(({ node: t }) => ({
    id: t.id,
    sku: t.sku,
    title: t.title,
    price: +t.price.amount,
    compareAt: t.compareAtPrice ? +t.compareAtPrice.amount : null,
    stock: t.quantityAvailable
  }))
})), Se = Object.fromEntries(Te.map((e) => [e.handle, e]));
Te.filter((e) => !e.tags.includes("gift"));
const Ye = we.data.shop.offers;
+we.data.shop.freeShippingThreshold.amount;
Se["the-routine"].includes.map((e) => Se[e]);
Ee(Ye.cutoff);
const fe = (e, t = {}) => document.dispatchEvent(new CustomEvent("cart:change", { detail: { cart: e, ...t } }));
function Xe(e = window.Shopify && window.Shopify.routes && window.Shopify.routes.root || "/") {
  const t = (r) => r.ok ? r.json() : r.json().then((s) => {
    throw new Error(s.description || "Cart error");
  }), a = (r) => ({
    items: r.items.map((s) => ({
      key: s.key,
      handle: s.handle,
      variantId: s.variant_id,
      qty: s.quantity,
      title: s.product_title,
      variantTitle: s.variant_title && s.variant_title !== "Default Title" ? s.variant_title : "",
      unit: s.final_price / 100,
      compareUnit: s.original_price > s.final_price ? s.original_price / 100 : null,
      line: s.final_line_price / 100,
      image: s.image,
      url: s.url,
      gift: !!(s.properties && s.properties._gift),
      plan: s.selling_plan_allocation ? s.selling_plan_allocation.selling_plan.name : null
    })),
    subtotal: r.items_subtotal_price / 100,
    total: r.total_price / 100,
    count: r.item_count,
    note: r.note || "",
    gift: !!(r.attributes && r.attributes.gift === "yes"),
    discounts: (r.cart_level_discount_applications || []).map((s) => ({ title: s.title, amount: s.total_allocated_amount / 100 }))
  }), n = (r, s) => fetch(e + r, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(s) }).then(t);
  return {
    get: () => fetch(`${e}cart.js`).then(t).then(a),
    async add(r, s = {}) {
      await n("cart/add.js", { items: r.map((u) => ({ id: u.variantId, quantity: u.qty || 1, ...u.plan ? { selling_plan: u.plan } : {}, ...u.properties ? { properties: u.properties } : {} })) });
      const d = a(await fetch(`${e}cart.js`).then(t));
      return fe(d, { added: r, ...s }), d;
    },
    async setQty(r, s, d = {}) {
      const u = a(await n("cart/change.js", { id: r, quantity: s }));
      return fe(u, d), u;
    },
    async setGift(r, s) {
      return a(await n("cart/update.js", { note: s, attributes: { gift: r ? "yes" : "no" } }));
    },
    // Cart AJAX API discount codes (an empty string removes them); checkout also gets ?discount= as a fallback
    async setDiscount(r) {
      return a(await n("cart/update.js", { discount: r }));
    },
    async refresh() {
      const r = a(await fetch(`${e}cart.js`).then(t));
      return fe(r, { silent: !0 }), r;
    }
  };
}
function Ze(e) {
  const t = e.querySelector(".carousel"), a = () => (t.querySelector(".carousel__track > *")?.offsetWidth || 300) + 24;
  e.querySelectorAll("[data-car]").forEach((r) => r.addEventListener("click", () => t.scrollBy({ left: +r.dataset.car * a(), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }))), t.addEventListener("keydown", (r) => {
    (r.key === "ArrowRight" || r.key === "ArrowLeft") && (r.preventDefault(), t.scrollBy({ left: (r.key === "ArrowRight" ? 1 : -1) * a(), behavior: "smooth" }));
  });
  const n = () => {
    const [r, s] = e.querySelectorAll("[data-car]");
    r.disabled = t.scrollLeft < 8, s.disabled = t.scrollLeft > t.scrollWidth - t.clientWidth - 8;
  };
  t.addEventListener("scroll", n, { passive: !0 }), n();
}
const ee = [
  { k: "feel", q: "An hour after washing, your skin feels…", o: [["tight", "Tight", "Like it shrank a size"], ["ok", "Comfortable", "Nothing to report"], ["shiny", "Shiny", "Oily by mid-morning"], ["mixed", "Both", "Tight cheeks, shiny nose"]] },
  { k: "concern", q: "What bothers you most right now?", o: [["redness", "Redness", "Flushing, red patches"], ["tightness", "Tightness", "Flaking, rough dry spots"], ["breakouts", "Breakouts", "Congestion, bumps"], ["dullness", "Dullness", "Rough, uneven, grey"]] },
  { k: "react", q: "When you try a new product, it…", o: [["often", "Stings often", "Most things burn a bit"], ["some", "Sometimes", "Acids and retinoids, mostly"], ["rarely", "Rarely", "My skin tolerates a lot"], ["unsure", "Not sure", "I don’t try many"]] },
  { k: "steps", q: "How many steps do you do now?", o: [["0", "None", "Water, maybe soap"], ["2", "One or two", "Cleanser and something"], ["4", "Three to five", "A real routine"], ["6", "Six or more", "Help"]] },
  { k: "sun", q: "On a normal day, your sun exposure is…", o: [["in", "Mostly indoors", "Office, home, windows"], ["commute", "A commute", "Out and about"], ["out", "A lot", "Outdoor work or sport"], ["varies", "It varies", "Depends on the season"]] },
  { k: "when", q: "When will you actually do it?", o: [["both", "Morning and night", "Twice a day is fine"], ["pm", "Night only", "Mornings are chaos"], ["am", "Morning only", "I’m asleep by ten"], ["both2", "Whenever I remember", "Honestly"]] }
];
function Qe(e, { byHandle: t, cart: a, money: n, routinePrice: r = 124, routineCompare: s = 146, url: d = (h) => `product.html?handle=${h}`, thumb: u = (h) => h.image ? `<img src="${h.image}" width="96" height="120" alt="" loading="lazy">` : "" }) {
  const h = e.querySelector("[data-quiz]"), m = e.querySelector("[data-progress]"), S = e.querySelector("[data-progress-text]"), l = {};
  let p = 0, C = null, y = !1;
  const L = (c) => c.replace(/\sloading="lazy"/g, "");
  let q = null;
  const g = () => {
    if (!q) {
      q = {};
      for (const c of ["oat-milk-cleanser", "ceramide-serum", "barrier-cream", "spf-40-fluid", "overnight-mask"]) {
        const k = document.createElement("div");
        k.innerHTML = t[c] ? L(u(t[c])) : "";
        const P = k.firstElementChild;
        P && (q[c] = P, (P.tagName === "IMG" ? P : P.querySelector("img"))?.decode?.().catch(() => {
        }));
      }
    }
  };
  function $(c = !0) {
    clearTimeout(C);
    const k = ee[p];
    m.style.width = `${(p + 1) / (ee.length + 1) * 100}%`, S.textContent = `Question ${p + 1} of ${ee.length}`, h.innerHTML = `<fieldset class="q"><legend class="h2">${_(k.q)}</legend>
    <div class="q__opts">${k.o.map(([H, J, x], Y) => `<label class="q__opt"><input type="radio" name="${k.k}" value="${H}" ${l[k.k] === H ? "checked" : ""}/><span><em aria-hidden="true">${String.fromCharCode(65 + Y)}</em><b>${J}</b><i>${x}</i></span></label>`).join("")}</div></fieldset>
    <div class="quiz__nav"><button class="btn btn--ghost" type="button" data-back ${p === 0 ? "disabled" : ""}>Back</button></div><p class="fine quiz__hint" data-hint aria-live="polite"></p>`;
    const P = h.querySelector("legend");
    P.setAttribute("tabindex", "-1"), e.dispatchEvent(new CustomEvent("quiz:step", { detail: { i: p, key: k.k } })), c && (P.focus({ preventScroll: !0 }), P.getBoundingClientRect().top < 80 && P.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  }
  const O = () => {
    clearTimeout(C), p < ee.length - 1 ? (p++, $()) : B();
  }, F = (c) => {
    l[c.name] = c.value, g(), clearTimeout(C), C = setTimeout(O, matchMedia("(prefers-reduced-motion: reduce)").matches ? 120 : 280);
  }, V = (c) => {
    const k = h.querySelector("[data-hint]");
    k && (k.textContent = c);
  };
  h.addEventListener("pointerdown", () => {
    y = !1;
  }), h.addEventListener("keydown", (c) => {
    const k = c.target.closest?.(".q__opt input");
    if (k) {
      if (c.key.startsWith("Arrow")) {
        y = !0;
        return;
      }
      y = !1, c.key === "Enter" && (c.preventDefault(), k.checked = !0, F(k));
    }
  }), h.addEventListener("change", (c) => {
    l[c.target.name] = c.target.value, V(y ? "Press Enter to go on with this answer." : "");
  }), h.addEventListener("click", (c) => {
    if (c.target.closest("[data-back]")) {
      clearTimeout(C), p--, $();
      return;
    }
    const k = c.target.closest(".q__opt input");
    k && !y && F(k);
  }), h.addEventListener("submit", (c) => {
    c.preventDefault(), h.querySelector(".q") && l[ee[p].k] && O();
  });
  function B() {
    m.style.width = "100%", S.textContent = "Done. Here is your routine.";
    const c = ["oat-milk-cleanser", "ceramide-serum"], k = { "oat-milk-cleanser": "Cleans without the tight feeling.", "ceramide-serum": "Puts the lipids back. Everyone gets this one." };
    l.when !== "am" && (l.feel !== "shiny" || l.concern === "redness" || l.concern === "tightness") && (c.push("barrier-cream"), k["barrier-cream"] = l.feel === "tight" ? "Your skin is losing water overnight; this seals it in." : "Locks the serum in at night."), l.when !== "pm" && l.sun !== "in" ? (c.push("spf-40-fluid"), k["spf-40-fluid"] = l.react === "often" ? "Zinc is the gentlest filter for skin that stings." : "Your days include sun. Mineral, sheer, step three in the morning.") : l.when !== "pm" && (c.push("spf-40-fluid"), k["spf-40-fluid"] = "Even indoors, windows let UVA through."), (l.concern === "dullness" || l.concern === "tightness" && l.feel === "tight") && (c.push("overnight-mask"), k["overnight-mask"] = "Two nights a week, for the rough patches.");
    const P = ["oat-milk-cleanser", "ceramide-serum", "barrier-cream", "spf-40-fluid"], H = P.every((v) => c.includes(v)), J = ["oat-milk-cleanser", "ceramide-serum", "spf-40-fluid", "barrier-cream", "overnight-mask"];
    c.sort((v, i) => J.indexOf(v) - J.indexOf(i));
    const x = { "oat-milk-cleanser": "AM + PM", "ceramide-serum": "AM + PM", "spf-40-fluid": "AM", "barrier-cream": "PM", "overnight-mask": "PM, twice a week" }, Y = c.map((v) => t[v]), ie = Y.reduce((v, i) => v + i.price, 0), U = c.filter((v) => !P.includes(v)), ue = P.filter((v) => !c.includes(v)), he = H ? r + U.reduce((v, i) => v + t[i].price, 0) : ie;
    h.innerHTML = `<div class="result" tabindex="-1">
    <p class="eyebrow">Your routine · ${c.length} products</p>
    <h2 class="h2">${l.concern === "redness" ? "Calm first, then rebuild." : l.concern === "breakouts" ? "Gentle beats harsh." : l.concern === "dullness" ? "Water in, texture out." : "Stop the leak, then seal it."}</h2>
    <ul class="result__list" role="list">${Y.map((v) => `<li class="result__item">${q?.[v.handle] ? `<i data-thumb="${v.handle}"></i>` : L(u(v))}<div><p class="result__when">${x[v.handle] || ""}</p><a class="h4" href="${d(v.handle)}" style="text-decoration:none">${_(v.title)}</a><p class="fine">${k[v.handle]}</p></div><strong>${n(v.price)}</strong></li>`).join("")}</ul>
    ${H ? `<p>These four are <strong>The Routine</strong>, so you pay <strong>${n(r)}</strong> instead of ${n(s)}${U.length ? ` (plus ${U.map((v) => t[v].title).join(", ")})` : ""}.</p>` : ""}
    ${!H && ue.length === 1 ? `<p class="result__nudge">Add the ${_(t[ue[0]].title)} and these become <strong>The Routine</strong>: all four for <strong>${n(r)}</strong> instead of ${n(s)}. <button class="link" type="button" data-make-routine>Make it the Routine · ${n(r + U.reduce((v, i) => v + t[i].price, 0))}</button></p>` : ""}
    ${he >= 90 ? '<p class="result__perk">Over $90, so an Overnight Mask Mini ships free with it.</p>' : ""}
    <div class="hero__ctas"><button class="btn btn--primary btn--lg" type="button" data-add-all>Add all · ${n(he)}</button><button class="btn btn--ghost btn--lg" type="button" data-restart>Start over</button></div>
    <p class="fine">60-day empty-bottle guarantee on all of it. Not working? Email us, keep the bottle, get the refund.</p></div>`, h.querySelectorAll("[data-thumb]").forEach((v) => v.replaceWith(q[v.dataset.thumb])), q = null;
    const oe = h.querySelector(".result");
    oe.focus({ preventScroll: !0 });
    const pe = (document.querySelector(".site-header")?.offsetHeight || 64) + 24, K = oe.getBoundingClientRect().top;
    (K < pe || K > innerHeight * 0.6) && scrollTo({ top: scrollY + K - pe, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), e.dispatchEvent(new CustomEvent("quiz:step", { detail: { i: ee.length, key: "result" } })), h.querySelector("[data-add-all]").addEventListener("click", () => {
      const v = (o) => ({ handle: o, variantId: t[o].variantId }), i = H ? [v("the-routine"), ...U.map(v)] : c.map(v);
      a.add(i, { label: "Your routine" });
    }), h.querySelector("[data-restart]").addEventListener("click", () => {
      p = 0, Object.keys(l).forEach((v) => delete l[v]), $();
    }), h.querySelector("[data-make-routine]")?.addEventListener("click", () => {
      const v = (i) => ({ handle: i, variantId: t[i].variantId });
      a.add([v("the-routine"), ...U.map(v)], { label: "The Routine" });
    });
  }
  $(!1);
}
const D = (e, t = document) => t.querySelector(e), W = { get: (e) => {
  try {
    return JSON.parse(localStorage.getItem(e));
  } catch {
    return null;
  }
}, set: (e, t) => {
  try {
    localStorage.setItem(e, JSON.stringify(t));
  } catch {
  }
} }, le = { get: (e) => {
  try {
    return sessionStorage.getItem(e);
  } catch {
    return null;
  }
}, set: (e, t) => {
  try {
    sessionStorage.setItem(e, t);
  } catch {
  }
} }, re = "dt-code-hold", $e = "dt-recent";
function Je(e) {
  const t = e.firstOrder || {}, a = () => W.get(re);
  return {
    enabled: t.enabled !== !1 && !!t.code,
    active() {
      const n = a();
      return n && !n.ended && n.exp > Date.now() ? n : null;
    },
    ended() {
      const n = a();
      return !!(n && (n.ended || n.exp <= Date.now()));
    },
    claim() {
      const n = a();
      if (n) return n;
      const r = { code: t.code, pct: t.pct, exp: Date.now() + (t.holdMinutes || 15) * 6e4 };
      return W.set(re, r), r;
    },
    end() {
      const n = a();
      n && !n.ended && (n.ended = !0, W.set(re, n));
    },
    left() {
      const n = a();
      return n ? Math.max(0, n.exp - Date.now()) : 0;
    }
  };
}
const Ce = (e) => {
  const t = Math.ceil(e / 1e3);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
function Ke({ cart: e, catalog: t, cfg: a, money: n, checkout: r, drawer: s }) {
  const d = Je(a), u = a.giftHandle, h = (i) => !!u && i.handle === u, m = (i) => i.items.filter((o) => !h(o)).reduce((o, f) => o + f.line, 0), S = (i, o) => i.items.some((f) => f.handle === o || (t.get(f.handle)?.includes || []).includes(o)), l = () => D(".drawer__live"), p = (i) => {
    const o = l();
    o && (o.textContent = "", requestAnimationFrame(() => {
      o.textContent = i;
    }));
  };
  let C = { items: [], subtotal: 0, count: 0 }, y = null, L = "";
  const q = () => [
    { at: a.freeShipping, label: "Free shipping", short: "Shipping" },
    a.giftAt && u && t.get(u) ? { at: a.giftAt, label: `Free ${t.get(u).title}`, short: "Gift", gift: t.get(u) } : null,
    a.discountAt ? { at: a.discountAt, label: `${a.discountPct}% off the bag`, short: `${a.discountPct}% off` } : null
  ].filter((i) => i && i.at > 0).sort((i, o) => i.at - o.at);
  function g(i) {
    const o = q(), f = m(i), b = o[o.length - 1].at, M = o.find((R) => f < R.at), E = i.count === 0 ? `Free shipping over ${n(a.freeShipping)}${o[1] ? `, a gift over ${n(o[1].at)}` : ""}.` : M ? `<strong>${n(M.at - f)}</strong> to ${M.label.charAt(0).toLowerCase()}${M.label.slice(1)}` : `<strong>Everything unlocked.</strong> Free shipping, the gift and ${a.discountPct}% off.`, z = Math.min(100, f / b * 100);
    return `<p class="tiers__msg" id="tiers-msg">${E}</p>
      <div class="tiers__track" role="progressbar" aria-labelledby="tiers-msg" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${Math.min(b, Math.round(f))}" aria-valuetext="${n(f)} of ${n(b)}">
        <div class="tiers__fill" style="transform:scaleX(${z / 100})"></div>
        ${o.map((R) => `<span class="tiers__node${f >= R.at ? " is-on" : ""}" style="left:${R.at / b * 100}%">${R.gift ? `<span class="tiers__dot tiers__dot--gift">${R.gift.thumb}</span>` : '<span class="tiers__dot"></span>'}<span class="tiers__lbl">${R.short}<em>${n(R.at)}</em></span></span>`).join("")}
      </div>`;
  }
  const $ = (i, o) => `<button class="btn btn--ghost btn--sm" type="button" data-offer-add="${_(i.handle)}"><span>${o || `Add · ${n(i.price)}`}</span><span class="sr-only">, ${_(i.title)}</span></button>`, O = (i, o, f) => `<div class="addon"><span class="addon__img">${i.thumb}</span><div class="addon__txt"><strong>${_(i.title)}</strong><span>${_(o || i.line || "")}</span></div>${$(i, f)}</div>`, F = (i, o) => {
    const f = t.get(i);
    return f && f.available !== !1 && !S(o, i) ? f : null;
  };
  function V(i) {
    if (!i.items.length) return "";
    const o = m(i), f = q().find((E) => o < E.at), b = (a.gapHandles || []).filter((E) => E !== y?.item.handle).map((E) => F(E, i)).filter(Boolean);
    if (f && b.length) {
      const E = f.at - o, z = b.filter((G) => G.price >= E).sort((G, me) => G.price - me.price), R = (z.length ? z : b.sort((G, me) => me.price - G.price)).slice(0, 2);
      return `<section class="addons" aria-label="Suggestions"><p class="addons__h">${f.gift ? `Add ${n(E)} more and the ${_(f.gift.title)} comes free. These fit:` : f.at === a.freeShipping ? `Add ${n(E)} more for free shipping. These fit:` : `${n(E)} from ${a.discountPct}% off the whole bag:`}</p>${R.map((G) => O(G)).join("")}</section>`;
    }
    const M = i.items.flatMap((E) => t.get(E.handle)?.postAdd || []).map((E) => F(E, i)).find(Boolean);
    return M ? `<section class="addons" aria-label="Suggestion"><p class="addons__h">Completes your routine:</p>${O(M)}</section>` : "";
  }
  function B(i) {
    if (!y || S(i, y.item.handle)) return "";
    const o = y.item;
    return `<div class="downsell" role="group" aria-label="A smaller option"><span class="downsell__img">${o.thumb}</span><p>Not ready for ${_(y.from)}? Try the <strong>${_(o.title)}</strong> for ${n(o.price)}.</p>${$(o, "Add instead")}<button class="icon-btn icon-btn--sm" type="button" data-downsell-x aria-label="Dismiss suggestion">${ae("close")}</button></div>`;
  }
  function c(i) {
    if (!d.enabled || !i.items.length) return "";
    const o = d.active();
    if (o) {
      const b = a.discountAt && m(i) >= a.discountAt;
      return `<div class="hold" data-hold><p>Your ${o.pct}% first-order code <strong>${_(o.code)}</strong> is held for <span class="hold__t" data-hold-t>${Ce(d.left())}</span>${b ? `. Your ${a.discountPct}% tier beats it, so that applies instead.` : ". It comes off at checkout."}</p></div>`;
    }
    const f = W.get(re);
    return f && d.ended() && Date.now() - f.exp < 30 * 6e4 ? `<div class="hold hold--ended"><p>Your first-order offer has ended. Shipping is still free over ${n(a.freeShipping)}.</p></div>` : "";
  }
  function k(i) {
    return `${L && i.items.length ? `<p class="gift-note">${L}</p>` : ""}${i.items.some(h) ? `<p class="gift-note">${_(t.get(u)?.title || "Your gift")} is on us while the bag stays over ${n(a.giftAt)}. If it drops below, the gift comes out.</p>` : ""}${B(i)}${c(i)}${V(i)}`;
  }
  function P(i) {
    const o = [`<div class="drawer__row"><span>Subtotal</span><strong>${n(i.subtotal)}</strong></div>`];
    return (i.discounts || []).forEach((f) => o.push(`<div class="drawer__row drawer__row--disc"><span>${_(f.title)}</span><span>−${n(f.amount)}</span></div>`)), (i.discounts || []).length && o.push(`<div class="drawer__row drawer__row--total"><span>Total</span><strong>${n(i.total)}</strong></div>`), o.join("");
  }
  let H = !1;
  async function J(i) {
    if (!u || !a.giftAt || H) return;
    const o = i.items.find(h), f = m(i), b = t.get(u);
    if (b) {
      H = !0;
      try {
        f >= a.giftAt && !o && i.items.length && le.get("dt-gift-declined") !== "1" ? (L = "", await e.add([{ handle: u, variantId: b.variantId, qty: 1, properties: { _gift: "yes" } }], { silent: !0 }), p(`${b.title} added free. Your bag is over ${n(a.giftAt)}.`)) : o && (f < a.giftAt || !i.items.some((M) => !h(M))) ? (L = i.items.some((M) => !h(M)) ? `The free ${_(b.title)} came out: your bag is under ${n(a.giftAt)} now.` : "", await e.setQty(o.key, 0, { silent: !0 }), p(`Free gift removed. Your bag is under ${n(a.giftAt)}.`)) : o && o.qty > 1 && await e.setQty(o.key, 1, { silent: !0 });
      } finally {
        H = !1;
      }
    }
  }
  const x = D("#added-sheet");
  let Y = null;
  const ie = (i) => {
    D("[data-sheet-bag]", x).textContent = `View bag (${i.count})`, D("[data-sheet-checkout]", x).textContent = `Check out · ${n(i.total ?? i.subtotal)}`;
  };
  function U() {
    !x || x.hidden || (x.classList.remove("is-on"), setTimeout(() => {
      x.hidden = !0;
    }, de() ? 0 : 200), Y?.focus?.());
  }
  function ue(i, o) {
    if (!x) return !1;
    const b = (t.get(i.handle)?.postAdd || []).map((M) => F(M, o)).find(Boolean);
    return Y = i.trigger || document.activeElement, D("[data-sheet-title]", x).textContent = `${i.label || "Item"} is in your bag.`, D("[data-sheet-body]", x).innerHTML = b ? `<p class="sheet__lead">${b.handle === "oat-milk-cleanser" ? "Most people start with the cleanser, so the serum has clean skin to work on." : `It pairs with the ${_(b.title.replace(/^The /, ""))}.`}</p>${O(b, b.line, `Add for ${n(b.price)}`)}` : "", ie(o), x.hidden = !1, requestAnimationFrame(() => x.classList.add("is-on")), D("[data-sheet-title]", x).focus({ preventScroll: !0 }), p(`${i.label || "Item"} added to bag. ${b ? `Suggested: ${b.title}, ${n(b.price)}.` : ""}`), !0;
  }
  x?.addEventListener("click", (i) => {
    i.target.closest("[data-sheet-close]") && U(), i.target.closest("[data-sheet-bag]") && (U(), s().open()), i.target.closest("[data-sheet-checkout]") && (U(), r());
  }), document.addEventListener("keydown", (i) => {
    i.key === "Escape" && x && !x.hidden && U();
  }), document.addEventListener("click", async (i) => {
    const o = i.target.closest("[data-offer-add]");
    if (o) {
      const f = t.get(o.dataset.offerAdd);
      if (!f) return;
      o.disabled = !0;
      const b = !!o.closest("#added-sheet");
      o.closest("#exit-offer")?.close();
      try {
        if (await e.add([{ handle: f.handle, variantId: f.variantId, qty: 1 }], { label: f.title, silent: b }), y = null, b) {
          const M = await e.get();
          D("[data-sheet-body]", x).innerHTML = `<p class="sheet__lead">${ae("check")} ${_(f.title)} added too.</p>`, ie(M), p(`${f.title} added to bag.`);
        }
      } finally {
        o.disabled = !1;
      }
    }
    i.target.closest("[data-downsell-x]") && (y = null, s().render(C), p("Suggestion dismissed"));
  });
  function he(i) {
    if (h(i)) {
      le.set("dt-gift-declined", "1");
      return;
    }
    const o = t.get(i.handle), f = o?.downsell || (o?.price > 30 ? a.trialHandle : ""), b = f && f !== i.handle ? t.get(f) : null;
    y = b && b.available !== !1 ? { from: o?.includes?.length ? `the full ${o.title.replace(/^The /, "").toLowerCase()}` : "a full size", item: b } : null, y && p(`Removed. A smaller option: ${b.title}, ${n(b.price)}.`);
  }
  let oe = /* @__PURE__ */ new Set();
  setInterval(() => {
    const i = d.active();
    if (document.querySelectorAll("[data-hold-t]").forEach((f) => {
      f.textContent = Ce(d.left());
    }), !i) {
      const f = W.get(re);
      f && !f.ended && (d.end(), p(`Your first-order code has ended. Shipping is still free over ${n(a.freeShipping)}.`), e.setDiscount?.("").then(() => e.refresh?.()));
      return;
    }
    const o = Math.ceil(d.left() / 6e4);
    (o === 5 || o === 1) && !oe.has(o) && (oe.add(o), p(`${o} minute${o > 1 ? "s" : ""} left on your first-order code.`));
  }, 1e3);
  function pe(i) {
    const o = D("#exit-offer");
    if (!o || !a.exit?.enabled || !d.enabled) return;
    const f = matchMedia("(min-width: 1024px) and (pointer: fine) and (hover: hover)"), b = Date.now() + 5e3, M = () => f.matches && Date.now() > b && !le.get("dt-exit") && !W.get(re) && (i() || D("#cart-drawer")?.open) && !D("#checkout-dialog")?.open;
    document.addEventListener("mouseout", (z) => {
      z.relatedTarget || z.clientY > 0 || !M() || (le.set("dt-exit", "1"), o.showModal());
    }), o.addEventListener("click", (z) => {
      (z.target === o || z.target.closest("[data-exit-close]")) && o.close();
    });
    const E = D("[data-exit-form]", o);
    E?.addEventListener("submit", async (z) => {
      if (E.dataset.native === "true") {
        le.set("dt-exit-claim", "1");
        return;
      }
      z.preventDefault();
      const R = D("input[type=email]", E), Ae = D("[data-exit-help]", E);
      if (!R.checkValidity()) {
        R.setAttribute("aria-invalid", "true"), Ae.textContent = "That email looks incomplete. Try name@domain.com.", R.focus();
        return;
      }
      R.removeAttribute("aria-invalid"), await K(), E.hidden = !0;
      const G = D("[data-exit-done]", o);
      G.hidden = !1, G.focus();
    }), D("[data-exit-done]", o)?.setAttribute("tabindex", "-1");
  }
  async function K() {
    const i = d.claim();
    try {
      await e.setDiscount?.(i.code);
    } catch {
    }
    await e.refresh?.(), p(`Code ${i.code} applied. Held for ${a.firstOrder.holdMinutes} minutes.`);
  }
  function v(i, o) {
    const f = (W.get($e) || []).filter((M) => M !== i);
    if (W.set($e, [i, ...f].slice(0, 8)), !o) return;
    const b = f.map((M) => t.get(M)).filter((M) => M && !(M.tags || []).includes("gift")).slice(0, 4);
    if (!b.length) {
      o.hidden = !0;
      return;
    }
    o.hidden = !1, D("[data-recent-list]", o).innerHTML = b.map((M) => `<li><a class="recent__card" href="${M.url}"><span class="recent__img">${M.thumb}</span><span class="recent__t">${_(M.title)}</span><span class="recent__p">${n(M.price)}</span></a></li>`).join("");
  }
  return {
    hold: d,
    isGift: h,
    spend: m,
    progress: g,
    extras: k,
    totals: P,
    onRemove: he,
    claim: K,
    exitIntent: pe,
    recent: v,
    // the sheet's 'View bag (n)' follows the bag, so it agrees with the header badge once the free gift lands
    onRender(i) {
      C = i, x && !x.hidden && ie(i);
    },
    onChange(i) {
      i.silent || J(i.cart);
    },
    onAdded(i) {
      return y = null, L = "", i.source === "pdp" ? ue(i, i.cart) : !1;
    }
  };
}
const ke = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function et(e, { webm: t, hevc: a, webmHd: n, hevcHd: r } = {}) {
  if (!e || (t = t || e.dataset.webm, a = a || e.dataset.hevc, n = n || e.dataset.webmHd || t, r = r || e.dataset.hevcHd || a, matchMedia("(min-width: 900px)").matches && (t = n, a = r), ke() || navigator.connection?.saveData)) return;
  const s = navigator.userAgent, d = document.createElement("video"), h = /AppleWebKit/.test(s) && !/(Chrome|Chromium|Edg|OPR|Android)\//.test(s) ? d.canPlayType('video/mp4; codecs="hvc1"') ? a : null : d.canPlayType('video/webm; codecs="vp9"') ? t : null;
  if (!h) return;
  const m = () => {
    const l = document.createElement("video");
    Object.assign(l, { muted: !0, loop: !0, playsInline: !0, autoplay: !0, preload: "auto", disablePictureInPicture: !0 }), l.setAttribute("muted", ""), l.setAttribute("playsinline", ""), l.setAttribute("aria-hidden", "true"), l.width = 640, l.height = 800, l.className = "hero__video", l.src = h, l.addEventListener("playing", () => e.classList.add("is-playing"), { once: !0 }), e.querySelector(".hero__poster").after(l);
    let p = !0;
    const C = () => p && !document.hidden ? l.play().catch(() => {
    }) : l.pause();
    new IntersectionObserver(([y]) => {
      p = y.isIntersecting, C();
    }).observe(e), document.addEventListener("visibilitychange", C);
  }, S = () => "requestIdleCallback" in window ? requestIdleCallback(m, { timeout: 1500 }) : setTimeout(m, 300);
  document.readyState === "complete" ? S() : addEventListener("load", S, { once: !0 });
}
function tt(e) {
  const t = e?.querySelector(".hero__em");
  if (!t || ke() || !matchMedia("(min-width: 900px)").matches) return;
  let a = 0, n = null;
  const r = () => {
    a = 0;
    const s = (Math.min(1, Math.max(0, scrollY / e.offsetHeight)) * -24).toFixed(1);
    s !== n && (n = s, t.style.setProperty("--py", `${s}px`));
  };
  addEventListener("scroll", () => {
    a || (a = requestAnimationFrame(r));
  }, { passive: !0 });
}
function nt(e) {
  const t = e?.querySelector("[data-routine-media]");
  if (!t) return;
  const a = [...t.querySelectorAll("[data-step-img]")], n = t.querySelector("[data-step-cap]"), r = [...e.querySelectorAll("[data-step]")], s = e.querySelector(".routine__grid"), d = ["Morning and night", "01 · the cleanser, a gel-cream", "02 · the serum, like water", "03 · the cream, cushiony"];
  new IntersectionObserver(([l], p) => {
    l.isIntersecting && (p.disconnect(), a.forEach((C) => {
      const y = C.tagName === "IMG" ? C : C.querySelector("img");
      y && (y.loading = "eager");
    }));
  }, { rootMargin: "100% 0px" }).observe(e);
  let u = 0;
  const h = (l) => {
    l !== u && (u = l, a.forEach((p) => p.classList.toggle("is-on", +p.dataset.stepImg === l)), r.forEach((p) => p.classList.toggle("is-on", +p.dataset.step === l)), s?.classList.toggle("is-reading", l > 0), n && (n.textContent = d[l] || d[0]));
  }, m = /* @__PURE__ */ new Map(), S = new IntersectionObserver((l) => {
    l.forEach((C) => m.set(C.target, C.isIntersecting));
    const p = r.filter((C) => m.get(C));
    p.length ? h(+p[p.length - 1].dataset.step) : r[0].getBoundingClientRect().top > innerHeight / 2 && h(0);
  }, { rootMargin: "-42% 0px -42% 0px" });
  r.forEach((l) => S.observe(l));
}
function at(e) {
  const t = [...e?.querySelectorAll("[data-to]") || []].filter((n) => n.dataset.to !== "" && !Number.isNaN(+n.dataset.to));
  if (!t.length || ke()) return;
  const a = (n, r) => {
    const s = Math.round(r);
    n.textContent = `${s < 0 ? "−" : n.dataset.prefix || ""}${Math.abs(s)}${n.dataset.suffix || ""}`;
  };
  t.forEach((n) => a(n, 0)), new IntersectionObserver(([n], r) => {
    if (!n.isIntersecting) return;
    r.disconnect();
    const s = performance.now(), d = 1300, u = (h) => {
      const m = Math.min(1, (h - s) / d), S = 1 - (1 - m) ** 3;
      t.forEach((l, p) => a(l, +l.dataset.to * Math.min(1, S * (1 + p * 0.04)))), m < 1 ? requestAnimationFrame(u) : t.forEach((l) => a(l, +l.dataset.to));
    };
    requestAnimationFrame(u);
  }, { threshold: 0.35 }).observe(e);
}
const w = (e, t = document) => t.querySelector(e), T = (e, t = document) => [...t.querySelectorAll(e)], I = window.DewTheme || {}, X = (e) => `$${(+e).toFixed(2).replace(/\.00$/, "")}`, se = Xe();
Ee(I.cutoff);
const Pe = () => {
  const e = je();
  return { ...e, left: e.minsLeft != null ? We(e.minsLeft) : null };
};
document.documentElement.classList.add("js");
Fe();
ze();
Oe();
const ce = {};
try {
  JSON.parse(w("#dew-catalog")?.textContent || "[]").filter(Boolean).forEach((e) => {
    const t = (a) => (Array.isArray(a) ? a : String(a || "").split(",")).map((n) => n.trim()).filter(Boolean);
    ce[e.handle] = { ...e, postAdd: t(e.postAdd), includes: t(e.includes), thumb: e.img ? `<img src="${e.img}" alt="" width="60" height="75" loading="lazy">` : "" };
  });
} catch {
}
const rt = { get: (e) => ce[e] || null }, Le = () => {
  const e = N.hold.active();
  location.href = `${I.routes?.root || "/"}checkout${e ? `?discount=${encodeURIComponent(e.code)}` : ""}`;
};
let qe;
const N = Ke({
  cart: se,
  catalog: rt,
  money: X,
  checkout: Le,
  drawer: () => qe,
  cfg: { freeShipping: I.freeShipping ?? 60, giftHandle: I.giftHandle, giftAt: I.giftAt, discountAt: I.discountAt, discountPct: I.discountPct, gapHandles: I.gapHandles || [], trialHandle: I.trialHandle, firstOrder: I.firstOrder || {}, exit: I.exit || {} }
});
qe = He(se, {
  freeShipping: I.freeShipping ?? 60,
  estimate: Pe,
  shopUrl: I.routes?.all || "/collections/all",
  quizUrl: I.routes?.quiz || "/pages/skin-quiz",
  thumb: (e) => e.image ? `<img src="${e.image}${e.image.includes("?") ? "&" : "?"}width=160" alt="" width="64" height="80" loading="lazy">` : "",
  progress: N.progress,
  extras: N.extras,
  totals: N.totals,
  onRemove: N.onRemove,
  onRender: N.onRender,
  onChange: N.onChange,
  onAdded: N.onAdded
});
T("[data-checkout]").forEach((e) => e.addEventListener("click", Le));
N.exitIntent(() => ["product", "cart"].includes(I.template));
w("#exit-offer [data-exit-success]") && sessionStorage.getItem("dt-exit-claim") === "1" && (sessionStorage.removeItem("dt-exit-claim"), N.claim().then(() => {
  const e = w("#exit-offer");
  w("[data-exit-form]", e).hidden = !0, w("[data-exit-done]", e).hidden = !1, e.showModal(), w("[data-exit-done]", e).focus();
}));
Ue();
Be();
et(w("[data-hero-stage]"));
tt(w(".hero"));
nt(w("#routine"));
at(w("[data-count]"));
const De = new IntersectionObserver((e) => e.forEach((t) => {
  t.isIntersecting && (t.target.classList.add("is-in"), De.unobserve(t.target));
}), { rootMargin: "0px 0px -10% 0px" });
T(".reveal").forEach((e) => De.observe(e));
T("[data-add-bundle]").forEach((e) => e.addEventListener("click", async () => {
  const t = e.textContent;
  if (e.getAttribute("aria-disabled") !== "true") {
    e.setAttribute("aria-disabled", "true"), e.textContent = "Adding…";
    try {
      const a = e.dataset.variants ? e.dataset.variants.split(",").map((n) => ({ variantId: +n, qty: 1 })) : [{ variantId: +e.dataset.variant, qty: 1 }];
      await se.add(a, { label: e.dataset.label || "The Routine" }), e.textContent = "Added. Add another?";
    } catch (a) {
      e.textContent = a.message || "Could not add. Try again.";
    }
    e.removeAttribute("aria-disabled"), setTimeout(() => {
      e.textContent = t;
    }, 4e3);
  }
}));
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-add-variant]");
  if (!t || (e.preventDefault(), t.getAttribute("aria-disabled") === "true")) return;
  t.setAttribute("aria-disabled", "true"), t.closest("#exit-offer")?.close();
  const a = t.dataset.handle ? { source: "pdp", handle: t.dataset.handle } : {};
  try {
    await se.add([{ variantId: +t.dataset.addVariant, qty: 1 }], { label: t.dataset.label, ...a });
  } finally {
    t.removeAttribute("aria-disabled");
  }
});
T("[data-carousel-root]").forEach(Ze);
T("[data-reviews-root]").forEach((e) => {
  const t = { type: "All", concern: "All", photo: !1, all: !1 }, a = T(".review", e), n = w("[data-rev-count]", e), r = w("[data-more-reviews]", e), s = () => {
    let d = 0, u = 0;
    a.forEach((m) => {
      const S = (t.type === "All" || m.dataset.type === t.type) && (t.concern === "All" || m.dataset.concern === t.concern) && (!t.photo || m.dataset.photo === "true");
      S && u++;
      const l = S && (t.all || d < 3);
      l && d++, m.hidden = !l;
    });
    const h = t.type !== "All" || t.concern !== "All" || t.photo;
    n && (n.textContent = h ? `${u} of the ${a.length} most helpful match` : `The ${a.length} most helpful reviews`), r && (r.hidden = t.all || u <= 3, r.textContent = `Read all ${u} ${h ? "matching " : ""}reviews`), w("[data-rev-empty]", e).hidden = u > 0;
  };
  T("[data-filter]", e).forEach((d) => {
    const u = (h) => {
      T("button", d).forEach((m) => {
        m.setAttribute("aria-checked", m === h), m.tabIndex = m === h ? 0 : -1;
      }), t[d.dataset.filter] = h.dataset.v, s();
    };
    d.addEventListener("click", (h) => {
      const m = h.target.closest("button");
      m && u(m);
    }), d.addEventListener("keydown", (h) => {
      const m = T("button", d), S = m.indexOf(document.activeElement);
      if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(h.key)) {
        h.preventDefault();
        const l = m[(S + (h.key === "ArrowRight" || h.key === "ArrowDown" ? 1 : m.length - 1)) % m.length];
        u(l), l.focus();
      }
    });
  }), w("[data-filter-photo]", e)?.addEventListener("change", (d) => {
    t.photo = d.target.checked, s();
  }), r?.addEventListener("click", () => {
    t.all = !0, s();
  }), s();
});
T("[data-product-form]").forEach((e) => {
  const t = w("[data-price]"), a = w("[name=quantity]", e), n = w("[data-atc]", e);
  if (!n) return;
  const r = w("[data-sticky]"), s = +(e.dataset.subDiscount || 0) / 100, d = () => w("[name=id]:checked", e) || w("[name=id]", e), u = () => w("[name=selling_plan]:checked", e), h = () => {
    const l = d(), p = +l.dataset.price / 100, C = l.dataset.compare ? +l.dataset.compare / 100 : null, y = u() && u().value, L = y ? p * (1 - s) : p;
    t.innerHTML = `<span>${X(L)}</span>${y || C ? `<s><span class="sr-only">Regular price </span>${X(y ? p : C)}</s>` : ""}`, n.textContent = l.dataset.available === "false" ? "Sold out" : `Add to bag · ${X(L * +a.value)}`, n.disabled = l.dataset.available === "false", T("[data-plan-price]", e).forEach((g) => {
      g.textContent = X(g.dataset.planPrice === "sub" ? p * (1 - s) : p);
    });
    const q = w("[data-stock]");
    if (q) {
      const g = +l.dataset.stock;
      q.hidden = !(g > 0 && g <= +(e.dataset.lowStock || I.lowStock || 30)), q.textContent = `Only ${g} left from this batch.`;
    }
    r && (w("[data-sticky-btn]", r).textContent = `Add · ${X(L)}`);
  };
  e.addEventListener("change", h), w(".stepper", e)?.addEventListener("click", (l) => {
    const p = l.target.closest("[data-q]");
    p && (a.value = Math.min(9, Math.max(1, +a.value + +p.dataset.q)), h());
  });
  const m = async (l) => {
    l?.preventDefault(), n.disabled = !0;
    try {
      const p = u();
      await se.add([{ variantId: +d().value, qty: +a.value, plan: p && p.value ? +p.value : null }], { label: e.dataset.title, source: "pdp", handle: e.dataset.handle, trigger: n });
    } catch (p) {
      n.textContent = p.message;
    }
    n.disabled = !1;
  };
  e.addEventListener("submit", m), r && (w("[data-sticky-btn]", r).addEventListener("click", m), new IntersectionObserver(([l]) => {
    const p = !l.isIntersecting && l.boundingClientRect.top < 0;
    r.classList.toggle("is-on", p), r.setAttribute("aria-hidden", !p), w("[data-sticky-btn]", r).tabIndex = p ? 0 : -1;
  }).observe(w("[data-buy-row]", e))), h();
  const S = e.dataset.handle;
  S && e.dataset.postAdd && ce[S] && !ce[S].postAdd.length && (ce[S].postAdd = e.dataset.postAdd.split(",").map((l) => l.trim())), N.recent(S, w("[data-recent]"));
});
T("[data-recs-url]").forEach(async (e) => {
  const t = e.closest("[data-complete]");
  for (const a of ["complementary", "related"])
    try {
      const n = await fetch(`${e.dataset.recsUrl}&intent=${a}`).then((s) => s.ok ? s.text() : ""), r = new DOMParser().parseFromString(n, "text/html").querySelector(".complete__list");
      if (r && r.children.length) {
        e.replaceWith(r);
        return;
      }
    } catch {
    }
  t && (t.hidden = !0);
});
T("[data-eta]").forEach((e) => {
  const t = () => {
    const a = Pe();
    w("[data-eta-text]", e).innerHTML = `${a.left ? `Order in the next <strong>${a.left}</strong> for dispatch today.` : `Ships ${a.ship}.`} <span class="muted">Arrives by ${a.arrive}.</span>`, T("[data-eta-date]").forEach((n) => {
      n.textContent = a.arrive;
    });
  };
  t(), setInterval(t, 6e4);
});
T("[data-quiz-root]").forEach((e) => {
  const t = JSON.parse(w("[data-quiz-products]", e).textContent), a = { "oat-milk-cleanser": ["tube", "#B9C3AE", 1, "Cleanse"], "ceramide-serum": ["dropper", "#B7C6CF", 2, "Repair"], "barrier-cream": ["jar", "#D9C7AE", 3, "Seal"], "spf-40-fluid": ["fluid", "#E8BE9C", 3, "Protect"], "overnight-mask": ["jar", "#C7BACB", 0, "Reset"], "the-routine": ["jar", "#E9DDD3", 0, "Bundle"] };
  Object.values(t.products).forEach((n) => {
    const r = a[n.handle];
    r && (n.shape || (n.shape = r[0]), n.tint || (n.tint = r[1]), n.step || (n.step = r[2]), n.stepName || (n.stepName = r[3])), n.tagline || (n.tagline = "");
  }), Qe(e, { byHandle: t.products, cart: se, money: X, routinePrice: t.routinePrice, routineCompare: t.routineCompare, url: (n) => `${I.routes?.root || "/"}products/${n}` });
});
T("[data-cart-form] .stepper").forEach((e) => e.addEventListener("click", (t) => {
  const a = t.target.closest("[data-q]");
  if (!a) return;
  const n = w("input", e);
  n.value = Math.max(0, +n.value + +a.dataset.q), e.closest("form").requestSubmit();
}));
T(".pdp__gallery").forEach((e) => {
  const t = w("[data-thumbs]", e);
  if (!t) return;
  let a = 0;
  const n = (d) => {
    const u = T("button", t);
    a = (d + u.length) % u.length, u.forEach((h, m) => {
      h.setAttribute("aria-selected", m === a), h.tabIndex = m === a ? 0 : -1;
    }), T(".slide", e).forEach((h, m) => h.classList.toggle("is-on", m === a));
  };
  t.addEventListener("click", (d) => {
    const u = d.target.closest("button");
    u && n(T("button", t).indexOf(u));
  }), t.addEventListener("keydown", (d) => {
    const u = T("button", t), h = u.indexOf(document.activeElement);
    if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(d.key)) {
      d.preventDefault();
      const m = (h + (d.key === "ArrowDown" || d.key === "ArrowRight" ? 1 : u.length - 1)) % u.length;
      n(m), u[m].focus();
    }
  }), w("[data-gal-prev]", e)?.addEventListener("click", () => n(a - 1)), w("[data-gal-next]", e)?.addEventListener("click", () => n(a + 1));
  const r = w(".slides", e);
  let s = null;
  r?.addEventListener("touchstart", (d) => {
    s = d.touches[0].clientX;
  }, { passive: !0 }), r?.addEventListener("touchend", (d) => {
    if (s == null) return;
    const u = d.changedTouches[0].clientX - s;
    Math.abs(u) > 40 && n(a + (u < 0 ? 1 : -1)), s = null;
  });
});
