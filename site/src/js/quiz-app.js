import { esc } from './art.js';

const Q = [
  { k: 'feel', q: 'An hour after washing, your skin feels…', o: [['tight', 'Tight', 'Like it shrank a size'], ['ok', 'Comfortable', 'Nothing to report'], ['shiny', 'Shiny', 'Oily by mid-morning'], ['mixed', 'Both', 'Tight cheeks, shiny nose']] },
  { k: 'concern', q: 'What bothers you most right now?', o: [['redness', 'Redness', 'Flushing, red patches'], ['tightness', 'Tightness', 'Flaking, rough dry spots'], ['breakouts', 'Breakouts', 'Congestion, bumps'], ['dullness', 'Dullness', 'Rough, uneven, grey']] },
  { k: 'react', q: 'When you try a new product, it…', o: [['often', 'Stings often', 'Most things burn a bit'], ['some', 'Sometimes', 'Acids and retinoids, mostly'], ['rarely', 'Rarely', 'My skin tolerates a lot'], ['unsure', 'Not sure', 'I don’t try many']] },
  { k: 'steps', q: 'How many steps do you do now?', o: [['0', 'None', 'Water, maybe soap'], ['2', 'One or two', 'Cleanser and something'], ['4', 'Three to five', 'A real routine'], ['6', 'Six or more', 'Help']] },
  { k: 'sun', q: 'On a normal day, your sun exposure is…', o: [['in', 'Mostly indoors', 'Office, home, windows'], ['commute', 'A commute', 'Out and about'], ['out', 'A lot', 'Outdoor work or sport'], ['varies', 'It varies', 'Depends on the season']] },
  { k: 'when', q: 'When will you actually do it?', o: [['both', 'Morning and night', 'Twice a day is fine'], ['pm', 'Night only', 'Mornings are chaos'], ['am', 'Morning only', 'I’m asleep by ten'], ['both2', 'Whenever I remember', 'Honestly']] },
];
export function quizApp(root, { byHandle, cart, money, routinePrice = 124, routineCompare = 146, url = (h) => `product.html?handle=${h}`, thumb = (p) => (p.image ? `<img src="${p.image}" width="96" height="120" alt="" loading="lazy">` : '') }) {
const form = root.querySelector('[data-quiz]');
const bar = root.querySelector('[data-progress]');
const ptxt = root.querySelector('[data-progress-text]');
const ans = {};
let i = 0;
let wait = null; // the pending move to the next question
let arrowed = false; // arrow keys only move the choice inside a question; Enter or Space confirms it
// The result's thumbnails load and decode after the first answer, and those same elements are moved into the result,
// so it paints once with its images in place (a fresh <img> paints blank for a frame or two, even from the cache).
const eager = (html) => html.replace(/\sloading="lazy"/g, '');
let warm = null; // handle -> loaded thumbnail element, used up by the next result
const warmThumbs = () => {
  if (warm) return;
  warm = {};
  for (const h of ['oat-milk-cleanser', 'ceramide-serum', 'barrier-cream', 'spf-40-fluid', 'overnight-mask']) {
    const box = document.createElement('div');
    box.innerHTML = byHandle[h] ? eager(thumb(byHandle[h])) : '';
    const el = box.firstElementChild;
    if (!el) continue;
    warm[h] = el;
    (el.tagName === 'IMG' ? el : el.querySelector('img'))?.decode?.().catch(() => {});
  }
};

function step(focus = true) {
  clearTimeout(wait);
  const s = Q[i];
  bar.style.width = `${((i + 1) / (Q.length + 1)) * 100}%`;
  ptxt.textContent = `Question ${i + 1} of ${Q.length}`;
  form.innerHTML = `<fieldset class="q"><legend class="h2">${esc(s.q)}</legend>
    <div class="q__opts">${s.o.map(([v, t, d], n) => `<label class="q__opt"><input type="radio" name="${s.k}" value="${v}" ${ans[s.k] === v ? 'checked' : ''}/><span><em aria-hidden="true">${String.fromCharCode(65 + n)}</em><b>${t}</b><i>${d}</i></span></label>`).join('')}</div></fieldset>
    <div class="quiz__nav"><button class="btn btn--ghost" type="button" data-back ${i === 0 ? 'disabled' : ''}>Back</button></div><p class="fine quiz__hint" data-hint aria-live="polite"></p>`;
  const lg = form.querySelector('legend');
  lg.setAttribute('tabindex', '-1');
  root.dispatchEvent(new CustomEvent('quiz:step', { detail: { i, key: s.k } }));
  if (!focus) return;
  lg.focus({ preventScroll: true });
  // after a tap low on a phone screen the next question can start under the sticky header: bring its top back
  // (the legend's scroll-margin-top in styles.css keeps it clear of the header)
  if (lg.getBoundingClientRect().top < 80) lg.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
const next = () => { clearTimeout(wait); if (i < Q.length - 1) { i++; step(); } else result(); };
// picking an answer moves on by itself, after a beat so the picked card shows as picked
const choose = (input) => {
  ans[input.name] = input.value;
  warmThumbs();
  clearTimeout(wait);
  wait = setTimeout(next, matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 280);
};
const hint = (t) => { const h = form.querySelector('[data-hint]'); if (h) h.textContent = t; };
form.addEventListener('pointerdown', () => { arrowed = false; });
form.addEventListener('keydown', (e) => {
  const r = e.target.closest?.('.q__opt input'); if (!r) return;
  if (e.key.startsWith('Arrow')) { arrowed = true; return; }
  arrowed = false;
  if (e.key === 'Enter') { e.preventDefault(); r.checked = true; choose(r); }
});
form.addEventListener('change', (e) => {
  ans[e.target.name] = e.target.value;
  hint(arrowed ? 'Press Enter to go on with this answer.' : '');
});
form.addEventListener('click', (e) => {
  if (e.target.closest('[data-back]')) { clearTimeout(wait); i--; step(); return; }
  const r = e.target.closest('.q__opt input');
  if (r && !arrowed) choose(r); // tap, click or Space
});
form.addEventListener('submit', (e) => { e.preventDefault(); if (form.querySelector('.q') && ans[Q[i].k]) next(); });

function result() {
  bar.style.width = '100%'; ptxt.textContent = 'Done. Here is your routine.';
  const pick = ['oat-milk-cleanser', 'ceramide-serum'];
  const why = { 'oat-milk-cleanser': 'Cleans without the tight feeling.', 'ceramide-serum': 'Puts the lipids back. Everyone gets this one.' };
  if (ans.when !== 'am' && (ans.feel !== 'shiny' || ans.concern === 'redness' || ans.concern === 'tightness')) { pick.push('barrier-cream'); why['barrier-cream'] = ans.feel === 'tight' ? 'Your skin is losing water overnight; this seals it in.' : 'Locks the serum in at night.'; }
  if (ans.when !== 'pm' && ans.sun !== 'in') { pick.push('spf-40-fluid'); why['spf-40-fluid'] = ans.react === 'often' ? 'Zinc is the gentlest filter for skin that stings.' : 'Your days include sun. Mineral, sheer, step three in the morning.'; }
  else if (ans.when !== 'pm') { pick.push('spf-40-fluid'); why['spf-40-fluid'] = 'Even indoors, windows let UVA through.'; }
  if (ans.concern === 'dullness' || (ans.concern === 'tightness' && ans.feel === 'tight')) { pick.push('overnight-mask'); why['overnight-mask'] = 'Two nights a week, for the rough patches.'; }
  const core = ['oat-milk-cleanser', 'ceramide-serum', 'barrier-cream', 'spf-40-fluid'];
  const bundle = core.every((h) => pick.includes(h));
  // morning then night: cleanser and serum (both), SPF (morning), cream and mask (night)
  const ORDER = ['oat-milk-cleanser', 'ceramide-serum', 'spf-40-fluid', 'barrier-cream', 'overnight-mask'];
  pick.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const WHEN = { 'oat-milk-cleanser': 'AM + PM', 'ceramide-serum': 'AM + PM', 'spf-40-fluid': 'AM', 'barrier-cream': 'PM', 'overnight-mask': 'PM, twice a week' };
  const items = pick.map((h) => byHandle[h]);
  const sum = items.reduce((a, p) => a + p.price, 0);
  const extra = pick.filter((h) => !core.includes(h));
  const missing = core.filter((h) => !pick.includes(h));
  const total = bundle ? routinePrice + extra.reduce((a, h) => a + byHandle[h].price, 0) : sum;
  form.innerHTML = `<div class="result" tabindex="-1">
    <p class="eyebrow">Your routine · ${pick.length} products</p>
    <h2 class="h2">${ans.concern === 'redness' ? 'Calm first, then rebuild.' : ans.concern === 'breakouts' ? 'Gentle beats harsh.' : ans.concern === 'dullness' ? 'Water in, texture out.' : 'Stop the leak, then seal it.'}</h2>
    <ul class="result__list" role="list">${items.map((p) => `<li class="result__item">${warm?.[p.handle] ? `<i data-thumb="${p.handle}"></i>` : eager(thumb(p))}<div><p class="result__when">${WHEN[p.handle] || ''}</p><a class="h4" href="${url(p.handle)}" style="text-decoration:none">${esc(p.title)}</a><p class="fine">${why[p.handle]}</p></div><strong>${money(p.price)}</strong></li>`).join('')}</ul>
    ${bundle ? `<p>These four are <strong>The Routine</strong>, so you pay <strong>${money(routinePrice)}</strong> instead of ${money(routineCompare)}${extra.length ? ` (plus ${extra.map((h) => byHandle[h].title).join(', ')})` : ''}.</p>` : ''}
    ${!bundle && missing.length === 1 ? `<p class="result__nudge">Add the ${esc(byHandle[missing[0]].title)} and these become <strong>The Routine</strong>: all four for <strong>${money(routinePrice)}</strong> instead of ${money(routineCompare)}. <button class="link" type="button" data-make-routine>Make it the Routine · ${money(routinePrice + extra.reduce((a, h) => a + byHandle[h].price, 0))}</button></p>` : ''}
    ${total >= 90 ? '<p class="result__perk">Over $90, so an Overnight Mask Mini ships free with it.</p>' : ''}
    <div class="hero__ctas"><button class="btn btn--primary btn--lg" type="button" data-add-all>Add all · ${money(total)}</button><button class="btn btn--ghost btn--lg" type="button" data-restart>Start over</button></div>
    <p class="fine">60-day empty-bottle guarantee on all of it. Not working? Email us, keep the bottle, get the refund.</p></div>`;
  form.querySelectorAll('[data-thumb]').forEach((s) => s.replaceWith(warm[s.dataset.thumb]));
  warm = null; // a restart warms a fresh set
  const res = form.querySelector('.result');
  res.focus({ preventScroll: true });
  // land the result's first line below the sticky header, not under it
  const hh = (document.querySelector('.site-header')?.offsetHeight || 64) + 24;
  const top = res.getBoundingClientRect().top;
  if (top < hh || top > innerHeight * 0.6) scrollTo({ top: scrollY + top - hh, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  root.dispatchEvent(new CustomEvent('quiz:step', { detail: { i: Q.length, key: 'result' } }));
  form.querySelector('[data-add-all]').addEventListener('click', () => {
    const L = (h) => ({ handle: h, variantId: byHandle[h].variantId });
    const lines = bundle ? [L('the-routine'), ...extra.map(L)] : pick.map(L);
    cart.add(lines, { label: 'Your routine' });
  });
  form.querySelector('[data-restart]').addEventListener('click', () => { i = 0; Object.keys(ans).forEach((k) => delete ans[k]); step(); });
  form.querySelector('[data-make-routine]')?.addEventListener('click', () => {
    const L = (h) => ({ handle: h, variantId: byHandle[h].variantId });
    cart.add([L('the-routine'), ...extra.map(L)], { label: 'The Routine' });
  });
}
step(false);
}
