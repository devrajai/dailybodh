#!/usr/bin/env node
// Regenerates the offline datasets bundled/fetched by the Astro web app from the
// canonical generated data in ../docs/data (shared with the legacy site + APK).
//
//   cd astro && node scripts/prepare-data.mjs
//
// Outputs:
//   src/data/festivals.json         festival / observance list 2026-2031 (~50 KB, bundled)
//   src/data/rashifal-lang.json     English -> Hindi labels for the daily rashifal (~4 KB, bundled)
//   public/data/rashifal/YYYY.json  compact daily rashifal per year (lazy fetched, SW cached)
//   public/data/search-index.json   unified index over scripture, lessons, Q&A, glossary (lazy fetched)
//
// Nothing here needs the network: everything is derived from files already in the repo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const astroRoot = path.resolve(here, '..');
const docsData = path.resolve(astroRoot, '..', 'docs', 'data');
const srcData = path.join(astroRoot, 'src', 'data');
const publicData = path.join(astroRoot, 'public', 'data');
const rashifalOut = path.join(publicData, 'rashifal');

fs.mkdirSync(srcData, { recursive: true });
fs.mkdirSync(rashifalOut, { recursive: true });

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const writeJson = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value));
};

// 1. Festivals -----------------------------------------------------------------
const festivals = readJson(path.join(docsData, 'festivals.json'));
writeJson(path.join(srcData, 'festivals.json'), {
  note: festivals.note,
  location: festivals.location,
  from: festivals.from,
  to: festivals.to,
  festivals: festivals.festivals.map((f) => ({ d: f.d, n: f.n, k: f.k })),
});
console.log(`festivals: ${festivals.festivals.length} entries (${festivals.from}-${festivals.to})`);

// 2. Daily rashifal labels (English keys -> Hindi) ------------------------------
const lang = readJson(path.join(docsData, 'rashifal-lang.json'));
const pickHi = (obj) => {
  const out = {};
  for (const [key, value] of Object.entries(obj || {})) {
    if (value && typeof value === 'object' && typeof value.hi === 'string') out[key] = value.hi;
  }
  return out;
};
writeJson(path.join(srcData, 'rashifal-lang.json'), {
  templates: pickHi(lang.templates),
  bands: pickHi(lang.bands),
  planets: pickHi(lang.planets),
  house: lang.house?.hi || 'भाव',
  signs: pickHi(lang.signs),
});
console.log(`rashifal labels: ${Object.keys(lang.templates || {}).length} templates, ${Object.keys(lang.bands || {}).length} bands`);

// 3. Compact daily rashifal per year -------------------------------------------
const BAND_ORDER = ['Excellent', 'Good', 'Average', 'Mixed', 'Challenging'];
let years = 0;
for (const file of fs.readdirSync(docsData).sort()) {
  const m = /^rashifal-daily-(\d{4})\.json$/.exec(file);
  if (!m) continue;
  const daily = readJson(path.join(docsData, file)).daily || {};
  const days = {};
  for (const [date, arr] of Object.entries(daily)) {
    days[date] = arr.map((e) => [
      e.s,
      Math.max(0, BAND_ORDER.indexOf(e.b)),
      e.h,
      (e.f || []).join(','),
      (e.c || []).join(','),
    ]);
  }
  const outFile = path.join(rashifalOut, `${m[1]}.json`);
  writeJson(outFile, { year: Number(m[1]), bands: BAND_ORDER, days });
  years++;
  console.log(`rashifal ${m[1]}: ${Object.keys(days).length} days, ${(fs.statSync(outFile).size / 1024).toFixed(0)} KB`);
}
if (!years) console.warn('WARNING: no rashifal-daily-*.json files found');

// 4. Unified search index -------------------------------------------------------
const searchIndex = readJson(path.join(docsData, 'search-index.json'));
writeJson(path.join(publicData, 'search-index.json'), {
  note: searchIndex.note,
  count: searchIndex.count,
  entries: (searchIndex.entries || []).map((e) => ({ t: e.t, s: e.s, tab: e.tab, k: e.k, w: e.w })),
});
console.log(`search index: ${(searchIndex.entries || []).length} entries`);
