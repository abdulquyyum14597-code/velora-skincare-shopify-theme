import { chromium } from 'playwright';
const BASE = 'https://abdulquyyum14597-code.github.io/velora-skincare-shopify-theme';
const b = await chromium.launch();
const bad = []; const errs = [];
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  for (const p of ['', 'shop.html', 'product.html?handle=ceramide-serum', 'product.html?handle=the-routine', 'product.html?handle=barrier-cream', 'quiz.html', 'help.html', 'shop.html?concern=redness', '404.html']) {
    const pg = await ctx.newPage();
    pg.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
    pg.on('pageerror', (e) => errs.push(`${p}: ${e.message}`));
    pg.on('console', (m) => { if (m.type() === 'error') errs.push(`${p}: ${m.text()}`); });
    const res = await pg.goto(`${BASE}/${p}`, { waitUntil: 'networkidle' });
    for (let y = 0; y < 14000; y += 700) { await pg.mouse.wheel(0, 700); await pg.waitForTimeout(80); }
    await pg.waitForTimeout(500);
    console.log(w, p || 'index', res.status());
    await pg.close();
  }
  await ctx.close();
}
console.log('bad responses:', [...new Set(bad)]); console.log('errors:', errs);
await b.close();
