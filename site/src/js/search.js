// Product search: a top sheet over the ten products, matched on name, tagline, concerns and key ingredients.
import { listed, img, packOf, money } from './data.js';
import { esc } from './art.js';

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ' ');
export function search() {
  const dlg = document.getElementById('search');
  if (!dlg) return;
  const q = dlg.querySelector('[data-search-q]');
  const list = dlg.querySelector('[data-search-results]');
  const count = dlg.querySelector('[data-search-count]');
  const hay = listed.map((p) => [p, norm([p.title, p.tagline, (p.concerns || []).join(' '), (p.keyIngredients || []).join(' '), p.stepName || '', p.type || ''].join(' '))]);
  const row = (p) => `<li><a class="search__hit" href="product.html?handle=${p.handle}">${img(packOf(p.handle), '', { sizes: '64px' })}<span><strong>${esc(p.title)}</strong><span>${esc(p.tagline.split('.')[0])}.</span></span><span class="search__price">${money(p.variants[0].price)}</span></a></li>`;
  const render = () => {
    const words = norm(q.value).split(/\s+/).filter(Boolean);
    const hits = words.length ? hay.filter(([, h]) => words.every((w) => h.includes(w))).map(([p]) => p) : listed.filter((p) => p.tags.includes('bestseller') || p.handle === 'the-routine').slice(0, 4);
    list.innerHTML = hits.map(row).join('');
    count.textContent = words.length ? (hits.length ? `${hits.length} product${hits.length === 1 ? '' : 's'}` : `Nothing matches “${q.value.trim()}”. Try a concern below.`) : 'Most bought';
  };
  let opener = null;
  const open = (e) => { e.preventDefault(); opener = e.currentTarget; render(); dlg.showModal(); q.focus(); };
  document.querySelectorAll('[data-open-search]').forEach((b) => b.addEventListener('click', open));
  dlg.querySelector('[data-search-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => opener?.focus());
  q.addEventListener('input', render);
  // Escape closes even while the search field has text (a search input eats the first Escape to clear itself)
  dlg.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); dlg.close(); } });
  dlg.querySelector('[data-search-form]').addEventListener('submit', (e) => { e.preventDefault(); const a = list.querySelector('a'); if (a) location.href = a.href; });
}
