// Home hero: the cut-out clip, the parallax between the italic line and her, and two scroll moments below
// (the routine photo turning into each step's texture, the study numbers counting up once).
// Shared by the static site and the Shopify theme.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// The poster <img> is the LCP and stays put. The clip is added after `load`, sized to the poster, and only shown once
// it is really playing. WebKit (Safari, and every browser on iOS) takes HEVC with alpha; Chrome, Edge and Firefox take
// VP9 with alpha. The source is picked here, not by <source> order: Safari can play the WebM and drop its alpha.
export function heroVideo(stage, { webm, hevc, webmHd, hevcHd } = {}) {
  if (!stage) return;
  webm = webm || stage.dataset.webm; hevc = hevc || stage.dataset.hevc;
  webmHd = webmHd || stage.dataset.webmHd || webm; hevcHd = hevcHd || stage.dataset.hevcHd || hevc;
  // the sharper encode for wide screens, where she is drawn ~630px tall; phones take the lighter one
  if (matchMedia('(min-width: 900px)').matches) { webm = webmHd; hevc = hevcHd; }
  if (reduced() || navigator.connection?.saveData) return;
  const ua = navigator.userAgent;
  const probe = document.createElement('video');
  const webkit = /AppleWebKit/.test(ua) && !/(Chrome|Chromium|Edg|OPR|Android)\//.test(ua);
  const src = webkit
    ? (probe.canPlayType('video/mp4; codecs="hvc1"') ? hevc : null)
    : (probe.canPlayType('video/webm; codecs="vp9"') ? webm : null);
  if (!src) return; // poster only: better a still than a clip with a box around her

  const start = () => {
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, autoplay: true, preload: 'auto', disablePictureInPicture: true });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.width = 640; v.height = 800; v.className = 'hero__video'; v.src = src;
    v.addEventListener('playing', () => stage.classList.add('is-playing'), { once: true });
    stage.querySelector('.hero__poster').after(v);
    // pause while it is off screen or the tab is hidden
    let visible = true;
    const sync = () => (visible && !document.hidden ? v.play().catch(() => {}) : v.pause());
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(stage);
    document.addEventListener('visibilitychange', sync);
  };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 300));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
}

// 24px of parallax between the italic line and her, while the hero is on screen
export function heroParallax(hero) {
  const em = hero?.querySelector('.hero__em');
  if (!em || reduced() || !matchMedia('(min-width: 900px)').matches) return;
  let raf = 0, last = null;
  const draw = () => {
    raf = 0;
    const v = (Math.min(1, Math.max(0, scrollY / hero.offsetHeight)) * -24).toFixed(1);
    if (v !== last) { last = v; em.style.setProperty('--py', `${v}px`); }
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });
}

// The pinned routine photo cross-fades to the texture of the step being read
export function routineFade(root) {
  const fig = root?.querySelector('[data-routine-media]');
  if (!fig) return;
  const imgs = [...fig.querySelectorAll('[data-step-img]')];
  const cap = fig.querySelector('[data-step-cap]');
  const steps = [...root.querySelectorAll('[data-step]')];
  const grid = root.querySelector('.routine__grid');
  const CAPS = ['Morning and night', '01 · the cleanser, a gel-cream', '02 · the serum, like water', '03 · the cream, cushiony'];
  // the textures load as the section comes near, not with the page
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); imgs.forEach((i) => { const im = i.tagName === 'IMG' ? i : i.querySelector('img'); if (im) im.loading = 'eager'; }); } }, { rootMargin: '100% 0px' }).observe(root);
  let cur = 0;
  const show = (n) => {
    if (n === cur) return; cur = n;
    imgs.forEach((i) => i.classList.toggle('is-on', +i.dataset.stepImg === n));
    steps.forEach((s) => s.classList.toggle('is-on', +s.dataset.step === n));
    grid?.classList.toggle('is-reading', n > 0);
    if (cap) cap.textContent = CAPS[n] || CAPS[0];
  };
  const seen = new Map();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => seen.set(e.target, e.isIntersecting));
    const hit = steps.filter((s) => seen.get(s));
    if (hit.length) show(+hit[hit.length - 1].dataset.step);
    else if (steps[0].getBoundingClientRect().top > innerHeight / 2) show(0);
  }, { rootMargin: '-42% 0px -42% 0px' });
  steps.forEach((s) => io.observe(s));
}

// Study numbers count up once, the first time they are read
export function countUp(root) {
  const els = [...(root?.querySelectorAll('[data-to]') || [])].filter((el) => el.dataset.to !== '' && !Number.isNaN(+el.dataset.to));
  if (!els.length || reduced()) return;
  const fmt = (el, v) => { const n = Math.round(v); el.textContent = `${n < 0 ? '−' : el.dataset.prefix || ''}${Math.abs(n)}${el.dataset.suffix || ''}`; };
  els.forEach((el) => fmt(el, 0));
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return; io.disconnect();
    const t0 = performance.now(), D = 1300;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / D); const ease = 1 - (1 - k) ** 3;
      els.forEach((el, i) => fmt(el, +el.dataset.to * Math.min(1, ease * (1 + i * 0.04))));
      if (k < 1) requestAnimationFrame(tick); else els.forEach((el) => fmt(el, +el.dataset.to));
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.35 }).observe(root);
}
