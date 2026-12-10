// Dew Theory: all custom SVG art as pure functions (used by the static storefront
// and by tools/build-theme.mjs to write Liquid snippets).

let uidN = 0;
const uid = (p) => `${p}${(++uidN).toString(36)}`;

const COCOA = '#3B2A24';
const MILK = '#FBF8F4';

// ---------- the dew-drop mark ----------
export const dropMark = (size = 22) => `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6c3.4 4.3 6.4 8 6.4 11.6a6.4 6.4 0 0 1-12.8 0c0-3.6 3-7.3 6.4-11.6Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.2 14.6a3 3 0 0 0 2.6 2.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

// ---------- icon set: 24px grid, 1.5 stroke, round caps/joins ----------
const I = {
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
  rotate: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v3.8h3.8"/>',
};
export const icon = (name, cls = '') => `<svg class="ic ${cls}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${I[name]}</svg>`;
export const ICON_NAMES = Object.keys(I);

export const stars = (rating, size = 14) => {
  // true fractions: a 4.6 shows the fifth star 60% filled (a nested svg clips the fill)
  const P = 'm12 3.2 2.6 5.5 5.9.7-4.4 4 1.2 5.9L12 16.3l-5.3 3 1.2-5.9-4.4-4 5.9-.7L12 3.2Z';
  let s = '';
  for (let i = 1; i <= 5; i++) {
    const f = Math.max(0, Math.min(1, rating - (i - 1)));
    const fill = f >= 0.95 ? 'currentColor' : 'none';
    const part = f > 0.05 && f < 0.95 ? `<svg x="0" y="0" width="${(f * 24).toFixed(1)}" height="24"><path d="${P}" fill="currentColor"/></svg>` : '';
    s += `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P}" fill="${fill}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>${part}</svg>`;
  }
  return `<span class="stars" role="img" aria-label="${rating} out of 5 stars">${s}</span>`;
};

// ---------- bottles ----------
// viewBox 0 0 200 360, sitting on y=340. shape: tube | dropper | jar | fluid
export function bottleSVG(p, opts = {}) {
  const { shape, tint, step, label = p.title, sub = p.size, cls = '', title } = { ...p, ...opts };
  const g = uid('g');
  const hl = uid('h');
  const shade = `<defs>
    <linearGradient id="${g}" x1="0" x2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".22" stop-color="#fff" stop-opacity=".28"/>
      <stop offset=".34" stop-color="#fff" stop-opacity=".06"/><stop offset=".78" stop-color="#000" stop-opacity=".02"/>
      <stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
    <linearGradient id="${hl}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".3" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
  </defs>`;
  const name = esc(label);
  const words = name.split(' ');
  const l1 = words.length > 2 ? words.slice(0, words.length - 1).join(' ') : words[0];
  const l2 = words.length > 2 ? words[words.length - 1] : words.slice(1).join(' ');
  const lab = (x, y, w, h, small = false) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${MILK}"/>
    <text x="${x + 10}" y="${y + 17}" class="lbl-brand" fill="${COCOA}">DEW THEORY</text>
    ${step && w > 90 ? `<text x="${x + w - 10}" y="${y + 17}" class="lbl-brand" text-anchor="end" fill="${COCOA}">0${step}</text>` : ''}
    <text x="${x + 10}" y="${y + (small ? 40 : 46)}" class="lbl-name" fill="${COCOA}">${l1}</text>
    ${l2 ? `<text x="${x + 10}" y="${y + (small ? 58 : 66)}" class="lbl-name" fill="${COCOA}">${l2}</text>` : ''}
    <text x="${x + 10}" y="${y + h - 10}" class="lbl-sub" fill="${COCOA}">${esc(sub || '')}</text>`;
  let body = '';
  if (shape === 'tube') {
    body = `<path d="M40 30h120v16H40z" fill="${tint}"/><path d="M40 34h120" stroke="#000" stroke-opacity=".12" stroke-dasharray="2 3"/>
      <path d="M42 46h116c0 96-6 186-26 246H68C48 232 42 142 42 46Z" fill="${tint}"/>
      <path d="M42 46h116c0 96-6 186-26 246H68C48 232 42 142 42 46Z" fill="url(#${g})"/>
      <rect x="66" y="292" width="68" height="48" rx="6" fill="${COCOA}"/><rect x="66" y="292" width="68" height="48" rx="6" fill="url(#${hl})"/>
      ${lab(54, 96, 92, 120)}`;
  } else if (shape === 'dropper') {
    body = `<rect x="86" y="18" width="28" height="74" rx="14" fill="${COCOA}"/><rect x="86" y="18" width="28" height="74" rx="14" fill="url(#${hl})"/>
      <rect x="76" y="84" width="48" height="40" rx="4" fill="${MILK}"/><rect x="76" y="84" width="48" height="40" rx="4" fill="url(#${hl})" opacity=".5"/>
      <path d="M84 124h32v16c0 6 34 12 34 34v156a10 10 0 0 1-10 10H60a10 10 0 0 1-10-10V174c0-22 34-28 34-34v-16Z" fill="${tint}"/>
      <path d="M84 124h32v16c0 6 34 12 34 34v156a10 10 0 0 1-10 10H60a10 10 0 0 1-10-10V174c0-22 34-28 34-34v-16Z" fill="url(#${g})"/>
      <rect x="97" y="124" width="6" height="180" rx="3" fill="#fff" opacity=".35"/>
      ${lab(58, 196, 84, 112, true)}`;
  } else if (shape === 'jar') {
    body = `<rect x="34" y="176" width="132" height="46" rx="8" fill="${COCOA}"/><rect x="34" y="176" width="132" height="46" rx="8" fill="url(#${hl})"/>
      <path d="M34 214h132v8H34z" fill="#000" opacity=".2"/>
      <path d="M30 222h140v106a12 12 0 0 1-12 12H42a12 12 0 0 1-12-12V222Z" fill="${tint}"/>
      <path d="M30 222h140v106a12 12 0 0 1-12 12H42a12 12 0 0 1-12-12V222Z" fill="url(#${g})"/>
      ${lab(48, 238, 104, 88, true)}`;
  } else if (shape === 'fluid') {
    body = `<rect x="74" y="22" width="52" height="84" rx="10" fill="${MILK}"/><rect x="74" y="22" width="52" height="84" rx="10" fill="url(#${hl})" opacity=".6"/>
      <path d="M74 90h52" stroke="#000" stroke-opacity=".12"/>
      <path d="M66 106h68c6 0 10 4 10 10v214a10 10 0 0 1-10 10H66a10 10 0 0 1-10-10V116c0-6 4-10 10-10Z" fill="${tint}"/>
      <path d="M66 106h68c6 0 10 4 10 10v214a10 10 0 0 1-10 10H66a10 10 0 0 1-10-10V116c0-6 4-10 10-10Z" fill="url(#${g})"/>
      ${lab(62, 170, 76, 128, true)}`;
  }
  const t = title ? `<title>${esc(title)}</title>` : '';
  return `<svg class="bottle ${cls}" viewBox="0 0 200 360" ${title ? 'role="img"' : 'aria-hidden="true"'}>${t}${shade}
    <ellipse cx="100" cy="342" rx="${shape === 'jar' ? 78 : 58}" ry="7" fill="${COCOA}" opacity=".12"/>${body}</svg>`;
}

// The Routine bundle: four bottles leaning together
export function bundleSVG(list, title = 'The Routine', mini = false) {
  // content extents of each shape inside its 200-wide viewBox
  const ext = { tube: [38, 162], dropper: [48, 152], jar: [26, 174], fluid: [54, 146] };
  const gap = 10, W = 400;
  const widths = list.map((p) => ext[p.shape][1] - ext[p.shape][0]);
  const s = Math.min(1, (W - gap * (list.length - 1)) / widths.reduce((a, b) => a + b, 0));
  let x = (W - (widths.reduce((a, b) => a + b, 0) * s + gap * (list.length - 1))) / 2;
  const inner = list.map((p, i) => {
    const body = bottleSVG(p).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const g = `<g transform="translate(${(x - ext[p.shape][0] * s).toFixed(1)} ${(360 - 360 * s).toFixed(1)}) scale(${s.toFixed(3)})">${body}</g>`;
    x += widths[i] * s + gap;
    return g;
  }).join('');
  // minis: the same bottles at 70%, standing on the same floor, with a kraft box behind them
  const body = mini ? `<rect x="40" y="150" width="320" height="200" rx="6" fill="#D9C7AE" opacity=".55"/><path d="M40 190h320" stroke="#3B2A24" stroke-opacity=".12"/><g transform="translate(60 108) scale(.7)">${inner}</g>` : inner;
  return `<svg class="bottle bundle" viewBox="0 0 400 360" role="img"><title>${esc(title)}</title>${body}</svg>`;
}

// ---------- concern icons: skin cross-sections, 64px grid, 1.5 stroke ----------
const OX = '#6E1F2B';
const bricks = (y, gaps = []) => {
  let s = '';
  const w = 11;
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 5; i++) {
      const x = 6 + i * w + (r ? 5.5 : 0);
      if (x + w - 2 > 60) continue;
      if (gaps.includes(`${r}${i}`)) continue;
      s += `<rect x="${x}" y="${y + r * 6}" width="${w - 2}" height="4.5" rx="1.2"/>`;
    }
  }
  return s;
};
export const concernIcon = (key) => {
  const base = `fill="none" stroke="${COCOA}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`;
  const derm = '<path d="M4 34c6-3 10 3 16 0s10-3 16 0 10 3 16 0 6-2 8-1"/><path d="M4 58h56"/>';
  let x = '';
  if (key === 'redness') x = `${bricks(18)}${derm}<path d="M14 58c0-10 6-14 10-8s4 8 8 2 8-6 10 0 2 6 6 6" stroke="${OX}"/><path d="M22 48c3-4 6-3 7 0" stroke="${OX}"/>`;
  if (key === 'tightness') x = `${bricks(18, ['02', '13'])}${derm}<path d="M28 15c0-3 2-5 2-7 0 2 2 4 2 7a2 2 0 0 1-4 0Z" stroke="${OX}"/><path d="M41 12c0-2.5 1.6-4 1.6-5.6 0 1.6 1.6 3.1 1.6 5.6a1.6 1.6 0 0 1-3.2 0Z" stroke="${OX}"/><path d="M30 18v-1M42.6 18v-4" stroke="${OX}" stroke-dasharray="1 2"/>`;
  if (key === 'breakouts') x = `<path d="M6 18h14c4 0 5 3 6 8l2 20c.5 4 7.5 4 8 0l2-20c1-5 2-8 6-8h14"/><path d="M6 24h12M46 24h12"/><path d="M4 34c4-2 8 2 12 0M48 34c4-2 8 2 12 0"/><path d="M4 58h56"/><circle cx="32" cy="38" r="5" stroke="${OX}"/><path d="M24 14c4-6 12-6 16 0" stroke="${OX}"/>`;
  if (key === 'dullness') x = `<path d="M6 22l5-3 4 4 6-5 3 4 6-3 5 4 5-4 4 3 6-3 4 3 5-2"/><path d="M6 28h52" stroke-dasharray="3 3"/>${derm}<path d="M14 6l6 10M30 4v11M46 6l-5 10" stroke="${OX}"/><path d="M18 14l-6 4M42 14l6 4" stroke="${OX}" opacity=".6"/>`;
  return `<svg class="concern-ic" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" ${base}>${x}</svg>`;
};

// ---------- molecule line drawings (skeletal formulae, stylised) ----------
export const molecule = (key) => {
  const st = `fill="none" stroke="${COCOA}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
  const zig = (x, y, n, dx = 14, dy = 8, up = true) => {
    let d = `M${x} ${y}`;
    for (let i = 1; i <= n; i++) d += ` L${x + i * dx} ${y + ((i % 2) ^ (up ? 0 : 1) ? -dy : 0)}`;
    return `<path d="${d}"/>`;
  };
  const hex = (cx, cy, r) => {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = Math.PI / 6 + (i * Math.PI) / 3;
      return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    });
    return `<path d="M${pts.join(' L')} Z"/>`;
  };
  const lbl = (x, y, t, c = COCOA) => `<text x="${x}" y="${y}" class="atom" fill="${c}" stroke="none">${t}</text>`;
  let s = '';
  if (key === 'ceramides') {
    s = `<path d="M30 70 L44 62 L58 70"/><path d="M44 62 L44 48"/>${lbl(38, 44, 'OH', OX)}${lbl(56, 86, 'NH', OX)}
      <path d="M58 70 L58 84"/>${zig(58, 70, 13, 14, 8, true)}${zig(64, 94, 13, 14, 8, false)}<path d="M66 88 L64 94"/>${lbl(18, 76, 'HO', OX)}`;
  } else if (key === 'niacinamide') {
    s = `<path d="M104.2 86 L80 100 L55.8 86 L55.8 58 L80 44 L104.2 58 Z"/>
      <path d="M60.6 59.6 L80 48.8"/><path d="M99.4 59.6 L99.4 83.2"/><path d="M80 94.4 L60.6 83.2"/>
      <path d="M104.2 58 L128 44"/><path d="M128 44 L128 22"/><path d="M133 44 L133 24"/><path d="M128 44 L150 56"/>
      <circle cx="80" cy="100" r="8" fill="#E9DDD3" stroke="none"/>${lbl(75.5, 104.5, 'N', OX)}${lbl(125, 17, 'O', OX)}${lbl(152, 62, 'NH₂', OX)}`;
  } else if (key === 'panthenol') {
    s = `${lbl(14, 74, 'HO', OX)}<path d="M36 70 L50 62 L64 70 L78 62"/><path d="M64 70 L58 84 M64 70 L70 84"/><path d="M78 62 L92 70"/><path d="M78 62 L78 46"/>${lbl(70, 42, 'OH', OX)}
      <path d="M92 70 L106 62"/><path d="M90 72 L90 88"/><path d="M95 72 L95 88"/>${lbl(86, 102, 'O', OX)}${lbl(104, 58, 'NH', OX)}
      <path d="M124 62 L138 70 L152 62 L166 70"/>${lbl(168, 74, 'OH', OX)}`;
  } else if (key === 'squalane') {
    let d = '';
    for (let i = 0; i < 6; i++) d += `<path d="M${18 + i * 28} 84 L${32 + i * 28} 76" /><path d="M${32 + i * 28} 76 L${46 + i * 28} 84"/>${i % 2 ? '' : `<path d="M${32 + i * 28} 76 L${32 + i * 28} 60"/>`}`;
    s = d + `<path d="M18 84 L10 76"/><path d="M186 84 L194 76"/>`;
  } else if (key === 'zinc') {
    let d = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      const x = 30 + c * 34 + (r % 2 ? 17 : 0), y = 34 + r * 30;
      if (c < 4 || r % 2 === 0) d += `<path d="M${x} ${y} L${x + 17} ${y + 30}"/>`;
      if (c > 0 || r % 2) d += `<path d="M${x} ${y} L${x - 17} ${y + 30}"/>`;
      d += `<circle cx="${x}" cy="${y}" r="${(r + c) % 2 ? 5 : 3}" ${(r + c) % 2 ? `stroke="${OX}"` : 'fill="#3B2A24"'}/>`;
    }
    s = d;
  }
  return `<svg class="molecule" viewBox="0 0 210 130" aria-hidden="true" ${st}>${s}</svg>`;
};

// ---------- texture swatch (cream smear) ----------
export const swatch = (tint, kind = 'cream') => {
  const f = uid('f');
  const base = kind === 'gel' ? 0.9 : kind === 'fluid' ? 0.6 : 1.4;
  return `<svg class="swatch" viewBox="0 0 160 160" aria-hidden="true"><defs>
    <filter id="${f}" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency=".018 .045" numOctaves="3" seed="${kind.length * 7}" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="22" result="d"/>
      <feGaussianBlur in="d" stdDeviation="${base}" result="b"/>
      <feSpecularLighting in="b" surfaceScale="${kind === 'gel' ? 9 : 7}" specularConstant="1.1" specularExponent="${kind === 'gel' ? 40 : 18}" lighting-color="#fff" result="s"><fePointLight x="40" y="20" z="90"/></feSpecularLighting>
      <feComposite in="s" in2="d" operator="in" result="sc"/>
      <feMerge><feMergeNode in="d"/><feMergeNode in="sc"/></feMerge>
    </filter></defs>
    <path filter="url(#${f})" fill="${tint}" d="M26 96c-6-26 16-52 44-58s58 2 66 24-6 40-30 50-74 10-80-16Z"/></svg>`;
};

export function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
