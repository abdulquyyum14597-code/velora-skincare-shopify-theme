// DOM-only widgets shared by the static storefront and the Shopify theme.
export function carousel(root) {
  const sc = root.querySelector('.carousel');
  const step = () => (sc.querySelector('.carousel__track > *')?.offsetWidth || 300) + 24;
  root.querySelectorAll('[data-car]').forEach((b) => b.addEventListener('click', () => sc.scrollBy({ left: +b.dataset.car * step(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
  sc.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sc.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * step(), behavior: 'smooth' }); }
  });
  const upd = () => {
    const [p, n] = root.querySelectorAll('[data-car]');
    p.disabled = sc.scrollLeft < 8; n.disabled = sc.scrollLeft > sc.scrollWidth - sc.clientWidth - 8;
  };
  sc.addEventListener('scroll', upd, { passive: true }); upd();
}

export function beforeAfter(fig) {
  const frame = fig.querySelector('.ba__frame');
  const r = fig.querySelector('.ba__range');
  const set = () => { frame.style.setProperty('--pos', `${r.value}%`); r.setAttribute('aria-valuetext', `${100 - r.value}% day 28 visible`); };
  r.addEventListener('input', set); set();
}

