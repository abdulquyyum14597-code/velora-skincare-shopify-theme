import { boot, cart, thumbFor } from './boot.js';
import { byHandle, money, img } from './data.js';
import { quizApp } from './quiz-app.js';

boot();
quizApp(document, { byHandle, cart, money, thumb: (p) => thumbFor(p, '', '96px') });

// the side photo changes with the question
const fig = document.querySelector('[data-quiz-photo]');
const PH = { feel: 'hand-cleanser', concern: 'skin-macro', react: 'tex-ceramide-serum', steps: 'shelf', sun: 'tex-spf-40-fluid', when: 'tex-overnight-mask', result: 'lineup' };
document.addEventListener('quiz:step', (e) => {
  if (!fig || !matchMedia('(min-width: 900px)').matches) return;
  const name = PH[e.detail.key]; if (!name || fig.dataset.photo === name) return;
  fig.dataset.photo = name;
  const old = fig.querySelector('img');
  fig.insertAdjacentHTML('beforeend', img(name, '', { sizes: '30vw' }));
  const nu = fig.lastElementChild; nu.classList.add('is-in');
  requestAnimationFrame(() => requestAnimationFrame(() => { nu.classList.remove('is-in'); old?.classList.add('is-out'); setTimeout(() => old?.remove(), 600); }));
});
