import { chromium } from 'playwright';
const BASE = process.argv[2] || 'https://abdulquyyum14597-code.github.io/velora-skincare-shopify-theme';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const p = await ctx.newPage();
await p.goto(`${BASE}/`, { waitUntil: 'networkidle' });
const seq = [];
for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => { const a = document.activeElement; return (a.getAttribute('aria-label') || a.textContent || a.tagName).trim().slice(0, 32); })); }
console.log('tab order:', seq.join(' | '));
// reduced motion: below-the-fold reveals are visible without scrolling animation
await p.evaluate(() => document.querySelector('#ingredients').scrollIntoView());
await p.waitForTimeout(600);
console.log('reveal opacity (RM):', await p.evaluate(() => getComputedStyle(document.querySelector('.ing.reveal')).opacity));
console.log('lenis active (RM):', await p.evaluate(() => document.documentElement.classList.contains('lenis')));
// bundle add opens the drawer; Esc closes it and returns focus
await p.evaluate(() => document.querySelector('#bundle').scrollIntoView());
await p.locator('[data-add-bundle]').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
console.log('drawer open:', await p.evaluate(() => document.querySelector('#cart-drawer').open));
await p.keyboard.press('Escape'); await p.waitForTimeout(600);
console.log('drawer closed:', await p.evaluate(() => !document.querySelector('#cart-drawer').open), 'focus:', await p.evaluate(() => document.activeElement.textContent.trim().slice(0, 30)));
// PDP gallery by keyboard
await p.goto(`${BASE}/product.html?handle=barrier-cream`, { waitUntil: 'networkidle' });
await p.locator('[data-thumbs] button').first().focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
console.log('gallery slide on:', await p.evaluate(() => [...document.querySelectorAll('.slide')].findIndex((s) => s.classList.contains('is-on'))));
await b.close();
