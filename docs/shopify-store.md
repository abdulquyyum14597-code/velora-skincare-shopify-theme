# Putting Dew Theory on a real Shopify store

Status (2026-12-05): LIVE on the dev store. Theme 191253610745 is published; store renamed "Dew Theory". Done by tools/shopify_setup.py through `shopify store execute`: 18 dew.* metafield definitions, 10 products with photos, stock and metafields, published to Online Store; pages skin-quiz, shipping-returns, about; main-menu and footer menus; discounts (free Overnight Mask Mini at $90, 15% over $150, DEW10). Theme setting quiz_page set. Free shipping rate at $60 added. Test payment gateway activated (card 1 = approved). Storefront: https://dew-theory-demo.myshopify.com, password protected (dev store, can't be removed). Not done: Shopify Subscriptions app and Search & Discovery (app installs). Allow about 45 minutes. `theme.zip` and `products.csv` upload as they are.

What's in this folder:
- `theme.zip`: the Online Store 2.0 theme, v2 (photography-led redesign) with upsells and downsells (theme-check: 0 offenses). Home sections: Hero photo, Proof row, Product row, Routine, Feature product, Promo band, Textures, Results, Who makes it, Ingredient list, Shop by concern, Customer photos, Reviews, Quiz and promises. Every image slot takes a picked image and falls back to the shoot's photo bundled in `assets/photo-*.webp`.
- `products.csv`: 10 products in 38 rows (variants and images) in Shopify's import format. Each product carries its photo gallery (packshot, texture, in hand, on skin) as 1600 px JPEGs from https://abdulquyyum14597-code.github.io/velora-skincare-shopify-theme/photos/full/, so Shopify downloads them during the import.
  - **Core range:** Oat Milk Cleanser $28, Ceramide Serum ($46, $68, or 2 × 30 ml for $82, compare-at $92), Barrier Cream ($38, refill $64), SPF 40 Fluid $34, Overnight Mask $42.
  - **Sets:** The Routine $124 (compare-at $146) and The Repair Duo $74 (compare-at $84).
  - **Downsells:** Ceramide Serum Travel Size $16 and 7-Day Trial Kit $24.
  - **Free gift:** Overnight Mask Mini, $14, tagged `gift`. It is hidden from the grid and search, can't be added on its own, and is made free by a discount, see step 8.

## 1. Create a development store
1. Partner dashboard → **Stores** → **Add store** → **Create development store**.
2. Purpose: "Create a store to test and build". Name it, for example, `dew-theory-demo`. Pick the latest developer preview only if you need it.
3. Open the store admin. Development stores are password-protected until a plan is chosen. Share the storefront password, or turn the password off under Online Store → Preferences once the store is on a plan.

## 2. Define the metafields, before importing the CSV
Settings → **Custom data** → **Products** → **Add definition**. Use namespace `dew` and these keys and types:

| Name | Namespace and key | Type |
|---|---|---|
| Shape | `dew.shape` | Single line text (tube / dropper / jar / fluid) |
| Tint | `dew.tint` | Color |
| Step | `dew.step` | Integer |
| Step name | `dew.step_name` | Single line text |
| Size | `dew.size` | Single line text |
| Tagline | `dew.tagline` | Single line text |
| Key ingredients | `dew.key_ingredients` | Single line text, **list** |
| How to use | `dew.how_to_use` | Multi-line text |
| Ingredients INCI | `dew.inci` | Multi-line text |
| Clinical results | `dew.clinical` | Multi-line text |
| Rating | `dew.rating` | Decimal |
| Review count | `dew.review_count` | Integer |
| Downsell | `dew.downsell` | Single line text: a product handle, offered when this product is removed from the bag and as "Start with …" under the buy box |
| Post-add offer | `dew.post_add` | Single line text: comma-separated handles, the first one not already in the bag shows in the post-add sheet |
| Bundle | `dew.bundle` | Single line text: the handle of the set shown under "Usually bought together" |
| Complements | `dew.complements` | Single line text: comma-separated handles for "Complete it" |
| Includes | `dew.includes` | Single line text: comma-separated handles of what's inside a set |
| Bottle label | `dew.label` | Single line text: a shorter name for the drawn bottle, used only when a product has no photos |

The offer metafields are plain text holding handles, not product references. That way the CSV imports them as they are, and the theme looks them up with `all_products`. When a product has no curated "Complete it" list, the theme uses the section's product list and then Shopify's own recommendations (`intent=complementary`, then `related`).

The CSV's metafield columns (`Shape (product.metafields.dew.shape)` and so on) only import into definitions that already exist, which is why this step comes first. The theme still works if a metafield is empty. The card and product-page tint comes from `dew.shape` (falling back to a neutral paper tint).

## 3. Import products
Products → **Import** → choose `products.csv` → check "Overwrite products with matching handles" → **Upload and preview** → **Import products**.
You get the 10 products listed at the top. Each has 4 images, tags and the metafields above. Tags drive the quiet badges: `bestseller` on the serum, `back-in-stock` on the SPF, `new` on the new sets. They also drive `gift` and the `concern:*` filters.

Then check that every product is on the **Online Store** sales channel and that the inventory numbers look right. The SPF is set to 18, so its real low-stock line shows (threshold: Theme settings → Product page, default 30).

## 4. Upload the theme
Online Store → **Themes** → **Add theme** → **Upload zip file** → `theme.zip` → **Customize**, then **Publish** when you're happy with it.
The home page template already references products by handle (`the-routine`, `ceramide-serum` …), so the hero, routine builder and shop-by-concern sections fill in automatically after the import. Theme settings do the same: the gift product (`overnight-mask-mini`), the exit-offer kit and fallback downsell (`seven-day-kit`), and the gap-filler add-ons.

Alternative, with the Shopify CLI (also logs in with the Partner account):
```sh
unzip theme.zip -d dew-theme && cd dew-theme
shopify theme dev --store dew-theory-demo.myshopify.com   # local preview with hot reload
shopify theme push --unpublished                           # upload as a new theme
```

## 5. Collections
- **All**: `/collections/all` works without setup. The concern filter links use tag filtering on it (`/collections/all/concern-redness`).
- Optional automated collections: "Redness" (product tag equals `concern:redness`), and the same for tightness, breakouts and dullness. Also "Bundles" (tag `bundle`).

## 6. Pages and the skin quiz
1. Online Store → Pages → **Add page**: title "Skin quiz", handle `skin-quiz`, theme template **page.skin-quiz**.
2. Theme editor → Theme settings → **Cart** → set "Skin quiz page" to that page. The "Find your routine" buttons link there.
3. Optional pages: About, Ingredients glossary, Shipping & returns, FAQ. They use the default `page` template.

## 7. Navigation
Online Store → Navigation:
- `main-menu`: Shop all (/collections/all) · The Routine (/products/the-routine) · Ingredients (/#ingredients) · Skin quiz (/pages/skin-quiz) · Reviews (/#reviews)
- `footer-shop`: All products, The Routine, Gift card
- `footer-help`: Shipping & returns, FAQ, Contact, Track an order
- `footer-about`: Our story, Ingredients, Clinical results

The header and footer sections already point at these handles.

## 8. Shipping, discounts, subscriptions, checkout
The cart's reward bar has three milestones: free shipping at $60, a free gift at $90, 15% off at $150. The theme shows the progress and adds or removes the gift through the AJAX cart. The money comes from these Shopify settings, so set them to match:

1. **Free shipping:** Settings → Shipping and delivery → add a free rate with the condition "order price ≥ $60". This matches Theme settings → Cart → "Free shipping threshold".
2. **Free gift:** first make a smart collection `gift-eligible` ("Counts toward the free mini": product type is not equal to Gift; leave it unpublished). Then Discounts → Create → **Buy X get Y** → automatic. Name it "Free Overnight Mask Mini". Customer buys a minimum purchase amount of $90 from the collection `gift-eligible`; customer gets 1 *Overnight Mask Mini* free (100% off), once per order. Under Combinations, allow it to combine with order discounts. Don't use "Amount off products" for this: its minimum is measured against the discounted product alone, so a $14 mini never reaches $90 and the shopper pays for it. The theme adds the mini at $90 and takes it out if the bag drops below. If the shopper removes it, it isn't forced back in that session.
3. **15% tier:** Discounts → Create → **Amount off order** → automatic, 15%, minimum purchase $150. This matches Theme settings → Cart rewards.
4. **First-order code:** Discounts → Create → **Amount off order** → code `DEW10`, 10%, limited to one use per customer. The exit-intent offer and the newsletter give the code. The theme puts it on the bag (`/cart/update.js` with `discount`, plus `?discount=` on the checkout link) and shows a 15-minute hold with a real stored expiry that never restarts. When the hold ends, the theme takes the code off the bag. The code itself stays valid by Shopify's rules, so set an end date on the discount if you want a hard stop.
5. **Subscribe-and-save:** install the free **Shopify Subscriptions** app. Create a plan for the single products (not the kit or the gift): every 6, 8 or 10 weeks at 10% off. The product page renders `selling_plan_groups` and hides the block when there are none.
6. **Checkout:** Settings → Checkout → allow guest checkout. Settings → Payments → turn on Shop Pay and Shop Pay Installments. The product page then shows "or 4 payments of …" through `{{ form | payment_terms }}`. The dynamic checkout button and the cart's express buttons appear by themselves, and the payment icons come from `shop.enabled_payment_types`.
7. **Complementary recommendations (optional):** install Shopify's **Search & Discovery** app and add complementary products. The "Complete it" block uses them for any product without a `dew.complements` list.

## 8b. Shipping cutoff
Theme settings → **Shipping cutoff**: cutoff hour (default 2 pm), warehouse time zone (US Eastern), business days in transit (3), and closed dates. The product page and the bag use these for "Order in 2h 14m for dispatch today" and "Arrives by Thu, Dec 10", skipping weekends and the listed holidays.

## 9. Optional
- **3D model**: upload a `.glb` as product media and the product page leads with it through Shopify's `model_viewer_tag`.
- **Photos**: every home section has an image picker. Swap the bundled shoot for the brand's own photography there; the products' galleries come from product media.
- **Reviews**: the reviews section uses theme blocks (8 seeded). For a live store, connect Judge.me or Okendo and replace the section.

## Check before sharing
- **Home:** the hero photo loads first, product cards swap to the texture photo on hover, and "Add the Routine" opens the drawer at $124. The bar shows shipping and the gift unlocked, and the Overnight Mask Mini line reads "Free".
- **Product (Ceramide Serum):**
  - The photo gallery (5 images, arrows, swipe, arrow keys), badge "Bestseller", and "save $10" on the 2-pack.
  - The risk-reversal row and "Start with the Travel Size, $16".
  - One pairing box: "Usually bought together" (Repair Duo $74) above "Complete it" (add-ons not already in the duo).
  - "Add to bag" opens the post-add sheet offering the cleanser. Esc closes it.
- **Bag:** under $60 the add-ons that close the gap show up. Removing the serum offers the 7-Day Trial Kit or the travel size, and the offer can be dismissed.
- **Exit intent:** on desktop, move the pointer out of the top of a product page after 5 seconds. The offer shows once per session.
- **Checkout:** goes through Shopify's checkout, with DEW10 applied while the hold is active.
