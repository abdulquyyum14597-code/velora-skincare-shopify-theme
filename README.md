# Dew Theory

A hand-written Shopify Online Store 2.0 theme and storefront for a fragrance-free, barrier-repair skincare brand: three steps, five formulas, two sets, a 7-day trial kit and a gift-with-purchase mini.

![The transparent face-scan hero with its concern labels, texture-on-hover product cards, and the routine cross-fading to each step's texture](docs/scroll.gif)

**Case study (75 s)** · click the frame to play

[![Dew Theory case study video, 75 seconds](docs/case-study-poster.jpg)](https://abdulquyyum14597-code.github.io/velora-skincare-shopify-theme/case-study.mp4)

**Live site:** https://abdulquyyum14597-code.github.io/velora-skincare-shopify-theme/

**Live Shopify store:** https://dew-theory-demo.myshopify.com (password: raycke) · test payments: card number 1, any future expiry, any CVC

## What's inside

- **A face-scan hero.** A short clip of a woman turning into a face scan was keyed out frame by frame and ships as a transparent video over the page: VP9-alpha WebM for Chrome and Firefox and HEVC-alpha MP4 for Safari, with 1280 px versions on wide screens. An alpha WebP poster is the LCP. A scan line and four concern labels (dullness, tightness, redness, breakouts) sit on her face and link into the shop, and a product card names the serum she's wearing.
- **Rounded, tinted photography.** Every product is shot on paper tinted to its formula. Cards cross-fade to the formula's texture on hover, and the routine photo cross-fades to each step's texture as it scrolls.
- **A quiz that auto-advances.** Six single-choice questions with a photo each: tapping an answer moves on. The result lists morning, then night, and prices it as The Routine set when that's cheaper ($124 rather than $146).
- **The product page.** A slim buy box with sizes and subscribe-and-save through selling plans, a texture band in the product's tint, doses, how to use, an FAQ, and a sticky add bar that hides at the footer.
- **Upsells where they fit.** "Usually bought together" is a real set at a real price. A post-add sheet offers one relevant add-on. The bag has tiered rewards (free shipping at $60, a gift at $90, 15% off at $150) with a gap filler and an automatic gift line. Removing an item offers the trial kit, and an exit offer appears on desktop only, once per session.
- **Scroll lock.** While the bag, menu or a sheet is open, the page behind is locked: Lenis stops, the scrollbar's width is padded back so nothing shifts, the drawer body scrolls on its own with `overscroll-behavior: contain`, and the scroll position is restored on close (`site/src/js/ui.js`).

## Screens

| Desktop | |
|---|---|
| ![Hero](docs/screens/desktop-1.jpg) | ![The five formulas](docs/screens/desktop-2.jpg) |
| ![Skin quiz](docs/screens/desktop-3.jpg) | ![Product page](docs/screens/desktop-4.jpg) |

| Mobile | | | |
|---|---|---|---|
| ![Hero](docs/screens/mobile-1.jpg) | ![The routine](docs/screens/mobile-2.jpg) | ![Quiz](docs/screens/mobile-3.jpg) | ![Product page](docs/screens/mobile-4.jpg) |

## Repository layout

| Path | What |
|---|---|
| `theme/` | The Shopify theme: section groups, JSON templates, sections with schema blocks, `dew.*` product metafields, selling plans, `model_viewer_tag` for uploaded 3D models, and an AJAX cart drawer |
| `site/` | The same storefront as a static Vite build with a localStorage cart, deployed to GitHub Pages. `site/src/js/offers.js` drives the upsells for both builds |
| `site/tools/` | Theme assembly, the product CSV export, the hero label retouch, and end-to-end checks (live pages, accessibility, the money paths, upsells, exit intent) |
| `tools/` | Store setup over the Admin API (`shopify_setup.py`), the pre-launch sample clean-up (`clear_sample_content.py`) and the `gh-pages` deploy |
| `docs/shopify-store.md` | How the live store is set up |

## Stack

Shopify Liquid (OS 2.0 sections, metafields, selling plans, the AJAX cart and customer forms), vanilla JavaScript, Lenis and Vite 6. The checks run on Playwright.

## How it's built

- **One offers module, two runtimes.** `site/src/js/offers.js` holds every upsell, downsell and reward rule. The theme feeds it Liquid settings, metafields and the AJAX Cart API, and the static site feeds it a localStorage cart. Everything is editable in the theme editor.
- **Theme assets from the same source.** `site/tools/build-theme.mjs` bundles `theme-entry.js` and the CSS into `theme/assets`, copies the fallback photos, writes `templates/index.json` with the real copy and zips the theme. `make-csv.mjs` writes `products.csv` from the same product data.
- **A small JS budget.** Home-page JS is about 25 KB gzipped, plus 6.5 KB of Lenis. Photos are WebP at 480 and 960 px (1200 and 1920 for the hero), about 1.6 MB for the whole set, all lazy except the hero and the packshot, which the product page preloads before the script runs.
- **Honest conversion details.** The first-order code is held with a real expiry stored in the browser, so a reload never restarts it. The dispatch cut-off comes from settings (hour, time zone, transit days, closed dates). Low-stock lines appear only from tracked inventory, and stars only from metafields.
- **Accessibility.** Keyboard reachable everywhere with a skip link first, focus traps in the drawer and dialogs with focus returned, a tablist gallery and `aria-live` cart updates. Reduced motion turns off smooth scroll and zoom-on-hover.
- **Validated.** Shopify Theme Check reports 0 offenses, and the push to the store passes the server validator.

## Performance

Lighthouse 12.8, mobile, on the live home page (measured 2026-12-06, median of three runs):

| Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|
| 99 | 100 | 100 | 100 | 1.7 s | 40 ms | 0.001 |

The LCP element is the hero's alpha WebP poster. The transparent video starts after it.

## Before you launch

This store is set up as a showcase, so it ships with sample reviews, ratings, badges and other sample proof, marked illustrative in the footer. One command clears them before a real store opens:

```bash
python3 tools/clear_sample_content.py                                          # dry run: lists everything it would remove
python3 tools/clear_sample_content.py --push --store your-shop.myshopify.com   # clean the templates, clear the sample store data, push
```

It hides the sample reviews (the 4.8 / 3,912 score, the star split, "94% would buy again" and the cards) and the 28-day study section, blanks the hero's rating and study figure, and with `--store` deletes the sample `dew.rating`, `dew.review_count` and `dew.clinical` metafields and the `bestseller` tag. Don't re-run `site/tools/build-theme.mjs` over the cleaned templates; it writes the sample copy. `theme/` is left as it is: the cleaned copy goes to `build/theme-clean/`, and sections are hidden rather than deleted, so the store's own reviews app or real testimonials can take their place in the theme editor.

## Run locally

```bash
cd site
npm ci
npm run dev                    # http://localhost:5173/dew-theory/
npm run build                  # site/dist
node tools/build-theme.mjs     # theme assets and theme.zip
node tools/make-csv.mjs        # products.csv
```

On a store: `shopify theme dev --path theme --store <store>`. `tools/shopify_setup.py` sets up the store data, and `tools/deploy.sh` publishes `site/dist` to the `gh-pages` branch.

## Credits

All 26 photos, and the hero clip, were generated in Google Flow from one shared style prompt. General Sans and Erode are from Fontshare (ITF Free Font License). See [CREDITS.md](CREDITS.md).

Designed and built by Abdul Qayyum.
