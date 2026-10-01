#!/usr/bin/env node
// Generates /pseo-sitemap.xml from the PSEO pages that actually exist on disk.
//
// Every pseo-pages/*.html file becomes one <url> entry — no URLs are listed by
// hand, so pages the publisher adds daily are picked up on the next run.
//   - <loc>     the page's own <link rel="canonical"> (falls back to SITE_ORIGIN
//               + its path), so the sitemap always agrees with the page.
//   - <lastmod> the last git commit that touched the file; falls back to its
//               publishedAt in pseo-pages/index.json, then the file's mtime.
// Pages marked <meta name="robots" content="...noindex..."> are left out.
//
// Kept separate from /sitemap.xml (core pages), which this never touches.
// Usage: node .github/scripts/generate-pseo-sitemap.mjs   (run from any dir)

import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PSEO_DIR = 'pseo-pages';
const OUT_FILE = join(ROOT, 'pseo-sitemap.xml');
const SITE_ORIGIN = 'https://dealergtm.com';

const xmlEscape = (s) => s
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// Reads an attribute from the first tag matching `tagPattern`, regardless of
// attribute order or quote style.
function attrOf(html, tagPattern, attr) {
  const tag = html.match(tagPattern);
  if (!tag) return null;
  const m = tag[0].match(new RegExp(`\\b${attr}\\s*=\\s*(["'])(.*?)\\1`, 'i'));
  return m ? m[2].trim() : null;
}

function publishedAtBySlug() {
  const manifest = join(ROOT, PSEO_DIR, 'index.json');
  if (!existsSync(manifest)) return new Map();
  try {
    const entries = JSON.parse(readFileSync(manifest, 'utf8'));
    return new Map((Array.isArray(entries) ? entries : [])
      .filter((e) => e && e.slug && e.publishedAt)
      .map((e) => [e.slug, e.publishedAt]));
  } catch {
    return new Map();
  }
}

function gitLastModified(relPath) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', relPath],
      { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return out || null;
  } catch {
    return null;
  }
}

const toDate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};

const published = publishedAtBySlug();
const pages = readdirSync(join(ROOT, PSEO_DIR))
  .filter((name) => name.toLowerCase().endsWith('.html'))
  .map((name) => {
    const relPath = `${PSEO_DIR}/${name}`;
    const html = readFileSync(join(ROOT, relPath), 'utf8');

    const robots = attrOf(html, /<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>/i, 'content');
    if (robots && /noindex/i.test(robots)) return null;

    const canonical = attrOf(html, /<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/i, 'href');
    const loc = canonical && /^https?:\/\//i.test(canonical) ? canonical : `${SITE_ORIGIN}/${relPath}`;

    const slug = name.replace(/\.html$/i, '');
    const lastmod = toDate(gitLastModified(relPath))
      || toDate(published.get(slug))
      || toDate(statSync(join(ROOT, relPath)).mtime);

    return { loc, lastmod };
  })
  .filter(Boolean)
  // Newest first, then alphabetical, so the output is stable between runs.
  .sort((a, b) => b.lastmod.localeCompare(a.lastmod) || a.loc.localeCompare(b.loc));

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map((p) => [
    '  <url>',
    `    <loc>${xmlEscape(p.loc)}</loc>`,
    `    <lastmod>${p.lastmod}</lastmod>`,
    '  </url>',
  ].join('\n')),
  '</urlset>',
  '',
].join('\n');

const previous = existsSync(OUT_FILE) ? readFileSync(OUT_FILE, 'utf8') : null;
if (previous === xml) {
  console.log(`pseo-sitemap.xml unchanged (${pages.length} URLs)`);
} else {
  writeFileSync(OUT_FILE, xml, 'utf8');
  console.log(`pseo-sitemap.xml written (${pages.length} URLs)`);
}
