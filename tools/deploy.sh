#!/bin/bash
# Dew Theory: builds site/ with Vite and publishes site/dist.
# Publishes to the gh-pages branch of github.com/abdulquyyum14597-code/velora-skincare-shopify-theme as a normal commit (no force-push).
# GitHub Pages serves gh-pages; main holds the source and README and is never touched here.
set -e
# case-study.mp4 at the site root is the README's case-study video, published on its own; the exclude keeps --delete from removing it.
REPO=abdulquyyum14597-code/velora-skincare-shopify-theme
ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT/site" && npx vite build >/dev/null
OUT="$ROOT/site/dist"
TMP=$(mktemp -d)
git clone -q --depth 1 --branch gh-pages "https://github.com/$REPO.git" "$TMP"
rsync -a --delete --exclude .git --exclude case-study.mp4 --exclude .DS_Store "$OUT/" "$TMP/"
touch "$TMP/.nojekyll"
cd "$TMP" && git add -A
if git diff --cached --quiet; then echo "gh-pages already up to date"; else git commit -qm "Publish site build" && git push -q origin gh-pages; fi
cd "$ROOT" && rm -rf "$TMP"
echo "https://abdulquyyum14597-code.github.io/${REPO#*/}/"
