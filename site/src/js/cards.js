// One product card for the home bestsellers and the shop grid: packshot, texture on hover, honest proof.
import { img, packOf, hoverOf, alt, money } from './data.js';
import { stars, esc } from './art.js';

const badgeOf = (p) => (p.tags.includes('bestseller') ? 'Bestseller' : p.tags.includes('back-in-stock') ? 'Back in stock' : p.tags.includes('new') ? 'New' : '');
const TINT = { tube: 'sage', dropper: 'mist', jar: 'sand', fluid: 'apricot' };
export const tintOf = (p) => (p.handle.startsWith('overnight-mask') ? 'lilac' : TINT[p.shape] || 'paper');

export function card(p, { sizes = '(min-width: 1100px) 25vw, (min-width: 600px) 33vw, 50vw', feature = false, h = 'h3', swipe = false } = {}) {
  const v = p.variants[0];
  const hv = hoverOf(p.handle);
  const save = v.compareAt ? Math.round((1 - v.price / v.compareAt) * 100) : 0;
  const badge = badgeOf(p);
  const meta = p.shape === 'bundle' ? (p.mini ? 'Five minis · 7 days' : `${(p.includes || []).length} full sizes`) : p.size.split(' / ')[0];
  return `<li class="card${feature ? ' card--feature' : ''}" data-tint="${tintOf(p)}">
    <div class="card__media${swipe && hv && !feature ? ' card__media--swipe' : ''}">
      <div class="card__swipe">${img(packOf(p.handle), alt(packOf(p.handle)), { sizes: feature ? '(min-width: 900px) 50vw, 100vw' : sizes, cls: 'ph ph--main' })}
      ${hv && !feature ? img(hv, swipe ? alt(hv) : '', { sizes, cls: 'ph ph--hover' }) : ''}</div>
      ${swipe && hv && !feature ? '<span class="card__dots" aria-hidden="true"><i class="is-on"></i><i></i></span>' : ''}
      ${badge || save ? `<span class="card__badge">${save ? `Save ${save}%` : badge}</span>` : ''}
    </div>
    <div class="card__body">
      <div class="card__row"><${h} class="card__title"><a href="product.html?handle=${p.handle}">${esc(p.title)}</a></${h}><span class="card__price">${money(v.price)}${v.compareAt ? ` <s aria-label="Regular price ${money(v.compareAt)}">${money(v.compareAt)}</s>` : ''}</span></div>
      <p class="card__line">${esc(p.tagline)}</p>
      <div class="card__row card__row--foot">${p.rating ? `<span class="card__rating">${stars(p.rating, 12)} <span>${p.rating} · ${p.reviewCount.toLocaleString()}</span></span>` : `<span class="card__rating card__rating--new">${esc(meta)}</span>`}
        <button class="card__add" type="button" data-add="${p.handle}" aria-label="Add ${esc(p.title)}, ${money(v.price)}, to bag"><span aria-hidden="true">+</span> Add</button></div>
    </div></li>`;
}

export function wireAdds(root, cart) {
  // on touch screens the photo swipes to the texture; a tap on it still opens the product
  root.addEventListener('click', (e) => {
    const sw = e.target.closest('.card__media--swipe');
    if (sw && !e.target.closest('[data-add]')) { const a = sw.closest('.card')?.querySelector('.card__title a'); if (a) location.href = a.href; }
  });
  root.addEventListener('scroll', (e) => {
    const sw = e.target.classList?.contains('card__swipe') ? e.target : null; if (!sw) return;
    const n = Math.round(sw.scrollLeft / Math.max(1, sw.clientWidth));
    sw.parentElement.querySelectorAll('.card__dots i').forEach((d, i) => d.classList.toggle('is-on', i === n));
  }, { capture: true, passive: true });
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true') return;
    b.setAttribute('aria-disabled', 'true');
    await cart.add([{ handle: b.dataset.add }], { label: b.closest('.card').querySelector('.card__title').textContent, trigger: b });
    b.removeAttribute('aria-disabled');
  });
}
