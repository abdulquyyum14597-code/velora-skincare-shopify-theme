import raw from '../data/products.json';
import PHOTOS from '../data/photos.json';

// Flatten the Storefront-API-shaped JSON into plain objects the UI uses.
export const products = raw.data.products.edges.map(({ node: n }) => ({
  id: n.id,
  handle: n.handle,
  title: n.title,
  type: n.productType,
  tags: n.tags,
  tagline: n.tagline,
  html: n.descriptionHtml,
  ...n.metafields,
  price: +n.priceRange.minVariantPrice.amount,
  variants: n.variants.edges.map(({ node: v }) => ({
    id: v.id,
    sku: v.sku,
    title: v.title,
    price: +v.price.amount,
    compareAt: v.compareAtPrice ? +v.compareAtPrice.amount : null,
    stock: v.quantityAvailable,
  })),
}));

export const byHandle = Object.fromEntries(products.map((p) => [p.handle, p]));
// what the shop grid, quiz and search list: everything except the gift-with-purchase mini
export const listed = products.filter((p) => !p.tags.includes('gift'));
export const OFFERS = raw.data.shop.offers;
export const FREE_SHIP = +raw.data.shop.freeShippingThreshold.amount;
export const money = (n) => `$${(Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0)}`;
export const routineList = byHandle['the-routine'].includes.map((h) => byHandle[h]);

import { setCutoff } from './eta.js';
setCutoff(OFFERS.cutoff);
export { deliveryEstimate, fmtLeft } from './eta.js';

// ---------- photography ----------
// Every product image is a real photo from one shoot (one style prompt, same packs, same light).
// Files live in public/photos as <name>-<width>.webp; portrait shots are 4:5 (1856 x 2304 masters).
const BASE = import.meta.env.BASE_URL;
const DIMS = { 'hero-wide': [[1200, 1920], 1072 / 1920], 'hero-tall': [[480, 960], 1536 / 1228], lineup: [[900, 1600], 1696 / 2528], shelf: [[900, 1600], 1696 / 2528] };
export const photoSrc = (name, w) => `${BASE}photos/${name}-${w}.webp`;
export function img(name, alt, { sizes = '(min-width: 900px) 25vw, 50vw', cls = 'ph', eager = false } = {}) {
  const [ws, r] = DIMS[name] || [[480, 960], 2304 / 1856];
  const big = ws[ws.length - 1];
  return `<img class="${cls}" src="${photoSrc(name, ws[0])}" srcset="${ws.map((w) => `${photoSrc(name, w)} ${w}w`).join(', ')}" sizes="${sizes}" width="${big}" height="${Math.round(big * r)}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

// gallery per product (packshot first, then texture, hands, skin) and alt text: src/data/photos.json,
// shared with tools/make-csv.mjs so the Shopify import carries the same photos in the same order.
export const alt = (name) => PHOTOS.alt[name] || '';
export const GALLERY = PHOTOS.gallery;
export const packOf = (h) => `pack-${h}`;
// second image for the hover swap in product cards
export const hoverOf = (h) => (GALLERY[h] || [])[1];
