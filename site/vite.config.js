import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Tiny partials: <!--@header--> etc. are swapped for src/partials/header.html
const partials = () => ({
  name: 'partials',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => {
      const inc = (h, depth = 0) => (depth > 4 ? h : h.replace(/<!--@([\w-]+)-->/g, (_, n) => inc(readFileSync(resolve(__dirname, `src/partials/${n}.html`), 'utf8'), depth + 1)));
      return inc(html);
    },
  },
});

export default defineConfig({
  base: '/velora-skincare-shopify-theme/',
  plugins: [partials()],
  build: {
    target: 'es2020',
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        shop: resolve(__dirname, 'shop.html'),
        product: resolve(__dirname, 'product.html'),
        quiz: resolve(__dirname, 'quiz.html'),
        help: resolve(__dirname, 'help.html'),
        notfound: resolve(__dirname, '404.html'),
      },
    },
  },
});
