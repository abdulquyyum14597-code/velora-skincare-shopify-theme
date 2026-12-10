import { boot, cart, reveal } from './boot.js';
import { byHandle } from './data.js';
import { renderIngredients, reviews } from './sections.js';
import { heroVideo, heroParallax, routineFade, countUp } from './hero-video.js';
import { card, wireAdds } from './cards.js';

boot();
const BASE = import.meta.env.BASE_URL;
heroVideo(document.querySelector('[data-hero-stage]'), { webm: `${BASE}video/dew-scan.webm`, hevc: `${BASE}video/dew-scan-hevc.mp4`, webmHd: `${BASE}video/dew-scan-hd.webm`, hevcHd: `${BASE}video/dew-scan-hd-hevc.mp4` });
heroParallax(document.querySelector('.hero'));
routineFade(document.querySelector('#routine'));
countUp(document.querySelector('[data-count]'));

// Below-the-fold sections render when they come within ~1.5 screens, keeping startup light.
const near = (el, fn) => {
  if (!el) return;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); reveal(); } }, { rootMargin: '150% 0px' });
  io.observe(el);
};

const best = document.querySelector('[data-best]');
near(best, () => {
  best.innerHTML = ['ceramide-serum', 'oat-milk-cleanser', 'barrier-cream', 'spf-40-fluid', 'overnight-mask'].map((h) => card(byHandle[h], { sizes: '(min-width: 1100px) 20vw, (min-width: 600px) 33vw, 50vw' })).join('');
  wireAdds(best, cart);
});
near(document.querySelector('#ingredients'), () => renderIngredients(document.querySelector('[data-ingredients]')));
near(document.querySelector('#reviews'), () => reviews(document.querySelector('#reviews')));

// bundle add-to-cart
const bundleBtn = document.querySelector('[data-add-bundle]');
bundleBtn.addEventListener('click', async () => {
  if (bundleBtn.getAttribute('aria-disabled') === 'true') return;
  bundleBtn.setAttribute('aria-disabled', 'true');
  const label = bundleBtn.textContent;
  bundleBtn.textContent = 'Adding…';
  await cart.add([{ handle: 'the-routine' }], { label: 'The Routine' });
  bundleBtn.removeAttribute('aria-disabled'); bundleBtn.classList.add('is-done'); bundleBtn.textContent = 'Added. Add another?';
  setTimeout(() => { bundleBtn.classList.remove('is-done'); bundleBtn.textContent = label; }, 4000);
});

// holiday band: only between Nov 1 and the last order date for Christmas Eve delivery
const hol = document.querySelector('[data-holiday]');
if (hol) {
  const now = new Date(); const y = now.getFullYear();
  const last = new Date(y, 11, 17, 14); // Dec 17, 2 pm: ships same day, 3 business days lands Tue Dec 22, a day of slack
  if (now >= new Date(y, 10, 1) && now <= last) hol.hidden = false;
}
