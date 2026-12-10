// Writes ../products.csv in Shopify's product import format (one row per variant,
// extra rows per image), with dew.* metafield columns the theme reads.
import { readFileSync, writeFileSync } from 'node:fs';
const raw = JSON.parse(readFileSync(new URL('../src/data/products.json', import.meta.url)));
// product photos: the same gallery order as the site, 1600 px JPEGs served from GitHub Pages for Shopify to download
const IMG = 'https://abdulquyyum14597-code.github.io/velora-skincare-shopify-theme/photos/full';
const PHOTOS = JSON.parse(readFileSync(new URL('../src/data/photos.json', import.meta.url)));
const head = ['Handle', 'Title', 'Body (HTML)', 'Vendor', 'Product Category', 'Type', 'Tags', 'Published', 'Option1 Name', 'Option1 Value', 'Variant SKU', 'Variant Grams', 'Variant Inventory Tracker', 'Variant Inventory Qty', 'Variant Inventory Policy', 'Variant Fulfillment Service', 'Variant Price', 'Variant Compare At Price', 'Variant Requires Shipping', 'Variant Taxable', 'Variant Barcode', 'Image Src', 'Image Position', 'Image Alt Text', 'Gift Card', 'SEO Title', 'SEO Description', 'Variant Weight Unit', 'Cost per item', 'Status',
  'Shape (product.metafields.dew.shape)', 'Tint (product.metafields.dew.tint)', 'Step (product.metafields.dew.step)', 'Step name (product.metafields.dew.step_name)', 'Size (product.metafields.dew.size)', 'Tagline (product.metafields.dew.tagline)', 'Key ingredients (product.metafields.dew.key_ingredients)', 'How to use (product.metafields.dew.how_to_use)', 'Ingredients INCI (product.metafields.dew.inci)', 'Clinical results (product.metafields.dew.clinical)', 'Rating (product.metafields.dew.rating)', 'Review count (product.metafields.dew.review_count)',
  'Downsell (product.metafields.dew.downsell)', 'Post-add offer (product.metafields.dew.post_add)', 'Bundle (product.metafields.dew.bundle)', 'Complements (product.metafields.dew.complements)', 'Includes (product.metafields.dew.includes)', 'Bottle label (product.metafields.dew.label)'];
const q = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const grams = { 'Oat Milk Cleanser': 210, 'Ceramide Serum': 120, 'Barrier Cream': 150, 'SPF 40 Fluid': 110, 'Overnight Mask': 190, 'The Routine': 620, 'Ceramide Serum Travel Size': 45, '7-Day Trial Kit': 160, 'The Repair Duo': 280, 'Overnight Mask Mini': 50 };
const rows = [head];
for (const { node: p } of raw.data.products.edges) {
  const m = p.metafields;
  const tags = p.tags.join(', ');
  p.variants.edges.forEach(({ node: v }, i) => {
    const first = i === 0;
    const r = Object.fromEntries(head.map((h) => [h, '']));
    Object.assign(r, {
      Handle: p.handle, 'Option1 Name': p.variants.edges.length > 1 ? 'Size' : 'Title', 'Option1 Value': p.variants.edges.length > 1 ? v.title : 'Default Title',
      'Variant SKU': v.sku, 'Variant Grams': p.handle === 'ceramide-serum' && v.title.includes('50 ml') ? 170 : p.handle === 'ceramide-serum' && v.title.includes('2 ×') ? 240 : v.title.includes('100') ? 130 : grams[p.title], 'Variant Inventory Tracker': 'shopify', 'Variant Inventory Qty': v.quantityAvailable,
      'Variant Inventory Policy': 'deny', 'Variant Fulfillment Service': 'manual', 'Variant Price': v.price.amount, 'Variant Compare At Price': v.compareAtPrice?.amount || '',
      'Variant Requires Shipping': 'TRUE', 'Variant Taxable': 'TRUE', 'Variant Weight Unit': 'g', 'Cost per item': (v.price.amount * 0.24).toFixed(2),
    });
    if (first) Object.assign(r, {
      Title: p.title, 'Body (HTML)': p.descriptionHtml, Vendor: p.vendor, 'Product Category': 'Health & Beauty > Personal Care > Cosmetics > Skin Care', Type: p.productType, Tags: tags, Published: 'TRUE',
      'Image Src': `${IMG}/${PHOTOS.gallery[p.handle][0]}.jpg`, 'Image Position': 1, 'Image Alt Text': PHOTOS.alt[PHOTOS.gallery[p.handle][0]], 'Gift Card': 'FALSE',
      'SEO Title': `${p.title}: ${m.keyIngredients.slice(0, 2).join(', ')} | Dew Theory`, 'SEO Description': p.tagline, Status: 'active',
      'Shape (product.metafields.dew.shape)': m.shape, 'Tint (product.metafields.dew.tint)': m.tint, 'Step (product.metafields.dew.step)': m.step, 'Step name (product.metafields.dew.step_name)': m.stepName,
      'Size (product.metafields.dew.size)': m.size, 'Tagline (product.metafields.dew.tagline)': p.tagline, 'Key ingredients (product.metafields.dew.key_ingredients)': JSON.stringify(m.keyIngredients),
      'How to use (product.metafields.dew.how_to_use)': m.howToUse, 'Ingredients INCI (product.metafields.dew.inci)': m.inci, 'Clinical results (product.metafields.dew.clinical)': m.clinical,
      'Rating (product.metafields.dew.rating)': m.rating ?? '', 'Review count (product.metafields.dew.review_count)': m.reviewCount || '',
      'Downsell (product.metafields.dew.downsell)': m.downsell || '', 'Post-add offer (product.metafields.dew.post_add)': (m.postAdd || []).join(','), 'Bundle (product.metafields.dew.bundle)': m.bundle || '',
      'Complements (product.metafields.dew.complements)': (m.complements || []).join(','), 'Includes (product.metafields.dew.includes)': (m.includes || []).join(','), 'Bottle label (product.metafields.dew.label)': m.label || '',
    });
    rows.push(head.map((h) => r[h]));
  });
  PHOTOS.gallery[p.handle].slice(1).forEach((name, i) => {
    const r = Object.fromEntries(head.map((h) => [h, '']));
    Object.assign(r, { Handle: p.handle, 'Image Src': `${IMG}/${name}.jpg`, 'Image Position': i + 2, 'Image Alt Text': PHOTOS.alt[name] });
    rows.push(head.map((h) => r[h]));
  });
}
writeFileSync(new URL('../../products.csv', import.meta.url), rows.map((r) => r.map(q).join(',')).join('\n') + '\n');
console.log(rows.length - 1, 'rows');
