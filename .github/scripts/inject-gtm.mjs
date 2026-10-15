#!/usr/bin/env node
// Adds the Google Tag Manager snippets to every site page that lacks them:
// the script right after <head>, the noscript iframe right after <body>.
//
// PSEO pages are pushed by an external publisher, so the pseo-sitemap workflow
// runs this on every publish to tag new pages. Pages already containing the
// container ID are skipped, so GTM is never installed twice.
// Usage: node .github/scripts/inject-gtm.mjs   (run from any dir)

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GTM_ID = 'GTM-P937PDCD';

const HEAD_SNIPPET = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');</script>
<!-- End Google Tag Manager -->`;

const BODY_SNIPPET = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;

const files = ['.', 'pseo-pages'].flatMap((dir) =>
  readdirSync(join(ROOT, dir))
    .filter((name) => name.toLowerCase().endsWith('.html'))
    .map((name) => join(ROOT, dir, name)));

let added = 0;
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  if (html.includes(GTM_ID)) continue;
  // Skips files that aren't full pages, e.g. the Google site-verification file.
  const head = html.match(/<head\b[^>]*>/i);
  const body = html.match(/<body\b[^>]*>/i);
  if (!head || !body) continue;

  const out = html
    .replace(head[0], (tag) => `${tag}\n${HEAD_SNIPPET}`)
    .replace(body[0], (tag) => `${tag}\n${BODY_SNIPPET}`);
  writeFileSync(file, out, 'utf8');
  added++;
}
console.log(`GTM added to ${added} page(s)`);
