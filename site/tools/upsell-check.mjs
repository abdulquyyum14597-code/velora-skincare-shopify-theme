// Walks the upsell/downsell flow on the static storefront and screenshots each state.
// node tools/upsell-check.mjs [base]   → tools/cache/up-*.png
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:4317/velora-skincare-shopify-theme';
const C = new URL('./cache/', import.meta.url).pathname;
const b = await chromium.launch();
const errs = [];
const run = async (w, h, tag) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(`${tag} ${e.message}`));
  p.on('console', (m) => m.type() === 'error' && errs.push(`${tag} ${m.text()}`));
  await p.goto(`${BASE}/product.html?handle=oat-milk-cleanser`, { waitUntil: 'networkidle' });
  await p.goto(`${BASE}/product.html?handle=ceramide-serum`, { waitUntil: 'networkidle' });
  await p.locator('.pdp__info').screenshot({ path: `${C}up-${tag}-buybox.png` });
  await p.locator('[data-atc]').click();
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${C}up-${tag}-sheet.png` });
  const t = (s) => p.locator(s).first().innerText().catch(() => '');
  console.log(tag, 'sheet:', (await t('#added-sheet')).replace(/\s+/g, ' '));
  await p.locator('#added-sheet [data-offer-add]').click();
  await p.waitForTimeout(300);
  await p.locator('[data-sheet-bag]').click();
  await p.waitForTimeout(500);
  console.log(tag, 'tiers:', (await t('.tiers')).replace(/\s+/g, ' '));
  console.log(tag, 'extras:', (await t('.addons')).replace(/\s+/g, ' '));
  await p.screenshot({ path: `${C}up-${tag}-drawer1.png` });
  await p.locator('.addons [data-offer-add]').first().click();
  await p.waitForTimeout(600);
  console.log(tag, 'lines:', (await p.locator('.line__title').allInnerTexts()).join(' | '));
  console.log(tag, 'totals:', (await t('.drawer__totals')).replace(/\s+/g, ' '));
  // remove the cleanser → downsell row
  await p.locator('.line', { hasText: 'Oat Milk Cleanser' }).locator('[data-remove]').click();
  await p.waitForTimeout(600);
  console.log(tag, 'downsell:', (await t('.downsell')).replace(/\s+/g, ' '));
  console.log(tag, 'lines after remove:', (await p.locator('.line__title').allInnerTexts()).join(' | '));
  await p.screenshot({ path: `${C}up-${tag}-drawer2.png` });
  // claim the first-order code through the footer newsletter (exit intent is desktop mouse only)
  await p.evaluate(() => { localStorage.removeItem('dt-code-hold'); });
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.locator('.nl-form input').fill('test@example.com');
  await p.locator('.nl-form button').click();
  await p.waitForTimeout(400);
  await p.locator('[data-open-cart]').first().click();
  await p.waitForTimeout(1500);
  console.log(tag, 'hold:', (await t('.hold')).replace(/\s+/g, ' '));
  console.log(tag, 'totals:', (await t('.drawer__totals')).replace(/\s+/g, ' '));
  await p.screenshot({ path: `${C}up-${tag}-drawer3.png` });
  await p.locator('.drawer__panel').screenshot({ path: `${C}up-${tag}-panel.png` });
  await ctx.close();
};
await run(1440, 900, 'd');
await run(390, 844, 'm');
await b.close();
console.log('errors:', errs.length ? errs : 'none');
