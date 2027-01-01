# DailyBodh Astro

**Live site (GitHub Pages):** https://devrajai.github.io/dailybodh/ · **Legacy library:** https://devrajai.github.io/dailybodh/bodh/ · **Repo:** https://github.com/devrajai/dailybodh

100% **free**, **zero-API**, **zero-server**, **offline-capable** Vedic & Esoteric suite built with Vite + React + TypeScript + Tailwind CSS + `astronomy-engine`. This app lives in the `astro/` folder of the DailyBodh monorepo; every push to `main` is built with `VITE_BASE=/dailybodh/` and published to GitHub Pages by `.github/workflows/deploy-web.yml` together with the legacy site (`/bodh/`) and the Android updater manifest (`/download/`).

## Features (English + Hindi)
- **Today at a Glance (Dashboard)**: selected city's local date (DD/MM/YY), live Panchang strip, today's festivals & upcoming observances (2026–2031), and a daily Moon-sign **Rashifal** card (2026–2028, fetched once per year and cached offline).
- **Unified Search (Ctrl/⌘+K or `/`)**: searches every app module plus the offline Bodh knowledge index — 1,500+ scripture passages, astrology lessons, Q&A and glossary entries — and links deep into the Bodh Library. Works without an account or search API.
- **Unified Profile Vault**: Save multiple family profiles in `localStorage` with JSON export/import, plus a **complete offline backup** covering all app data (profiles, saved Sukhi AI reports, Sukhi Sathi chat, language & theme) in one file. Switch profile once to update every module, including on mobile.
- **Vedic Astrology (Kundali)**: Real ephemeris math (`astronomy-engine`) with selectable **Lahiri / Raman / KP** Ayanamsa, **North & South Indian** SVG charts (**D1 Lagna + D9 Navamsha**), planetary table (degrees, Nakshatra, Pada, Retrograde, Combustion, Dignity), **Vimshottari Mahadasha + Antardasha**, Manglik / Kaal Sarp / live Sade Sati, Yogas, and **Ashtakoot Gun Milan (36-point compatibility)** with its own partner birth city selector.
- **Daily Panchang, Choghadiya & Hora**: Offline sunrise/sunset/moonrise/moonset for 65+ cities (plus optional lookup of **any Indian town or village** from the bundled GeoNames gazetteer), Tithi, Paksha, Nakshatra, Yoga, Karana **with end times**, Panchak flag, Abhijit Muhurat, Rahu Kaal, Yamaganda, Gulika Kaal, **day & night Choghadiya**, all **24 planetary Hora**, festivals for the selected day and the next 30 days, and previous/next/today date navigation. All times respect the chosen city's time zone.
- **Lal Kitab**: Fixed-Aries house chart, *Soya Hua* (sleeping) planets, *Rin* (debt) checks, *Varshphal* age focus, **Kaalsarp Yoga detection with all 12 traditional types** (*Anant* to *Sheshnaag*, plus 6-of-7 partial note) with traditional reading and simple remedy, and filterable zero-cost practical remedies (*upays*) with Do/Don't cautions. Every planet card (and the Kaalsarp card) links straight into its lessons.
- **Lal Kitab Gyan Kosh (493 lessons)**: Offline index of the free *Red Book* Lal Kitab video course — search by planet (English/Hindi names), house, yuti, Kaalsarp type or remedy; filter by 14 series and houses 1–12; lesson cards show a cleaned title, class number, DD/MM/YY date (when known) and an external YouTube link. Only titles, links and our own tags ship (no transcripts); the first open fetches a ~145 KB index that the service worker then caches for offline use. Watching videos needs internet.
- **Numerology & Lo Shu Grid**: Dual **Chaldean & Pythagorean** systems, Mulank, Bhagyank, Kua Number, Personal Year/Month/Day, **3×3 Lo Shu Grid** with all 8 Planes/Raj Yogs, missing number balances, Live Name Correction Sandbox, Mobile/Vehicle/House checker, and PNG Story Card download.
- **Guided Interactive Palmistry**: Live SVG palm map (Hand Element, Life/Head/Heart/Fate lines, Mounts) with optional **100% private local photo overlay** (never uploaded anywhere).
- **Vastu Shastra Planner & Compass**: Interactive 9-zone Vastu Purusha Mandala room planner, live harmony score (0–100), renter-friendly no-demolition remedies, and browser `DeviceOrientationEvent` phone compass with manual dial fallback.
- **Sukhi AI — 5-Year Life, Love & Healing Report**: One-window form → detailed personal report book: Life Snapshot scores, Heart Map, Purpose & Career Map, year-by-year 5-year roadmap (Vimshottari Mahadasha–Antardasha + live Saturn/Jupiter/Rahu transits, action planner), communication scripts, self-love practices, routines, zero-cost remedies and dasha timeline. Print-to-PDF and share as text. Deterministic rules — no AI API, no paid data.
- **Sukhi Sathi — Talk & Heal Companion**: Private, rule-based emotional-wellness chat (English, Hindi & Gujarati keywords) for anxiety, self-worth, boundaries, relationships, grief, sleep, anger, career and tough conversations. Personalises replies with your saved Sukhi report, suggests grounding practices, and shows free 24×7 mental-health helplines (Tele-MANAS 14416, KIRAN, AASRA, 112) with crisis-first detection. Chat and reports stay in your browser's `localStorage`.
- **PWA, Offline & Accessibility**: Installable app with PNG icons (any + maskable), service worker pre-caching the app shell and caching fonts/lazy chunks/JSON on demand, self-hosted fonts (no Google Fonts request), code-split tabs, skip link, visible keyboard focus, `prefers-reduced-motion`, `aria-current` navigation and clean print styles.

## Free & Offline by Design
- **No server, no API keys, no signup, no tracking.** All calculations run in the browser.
- **All data is derived from files already in this repo** (`../docs/data`): festivals 2026–2031, daily rashifal 2026–2028, the search index, the Lal Kitab lesson index (titles/links/tags only, no transcripts), and the GeoNames India gazetteer served from the legacy site folder. No external requests at runtime; YouTube links only open when the user taps them.
- **Fonts**: Cinzel, Plus Jakarta Sans and Noto Sans Devanagari are self-hosted under the SIL Open Font License.
- **Town/village lookup**: place data © GeoNames (CC BY 4.0), loaded on demand from `/bodh/data/places/` (already published with the legacy site) and cached by the service worker.
- **Accessibility**: `localStorage` only, DD/MM/YY dates, 12-hour AM/PM times, INR formatting where money appears.

## Local Development
```bash
pnpm install
pnpm dev
```
`pnpm dev` serves at `/` by default. To mimic production under the `/dailybodh/` sub-path, run `VITE_BASE=/dailybodh/ pnpm dev` and open `http://localhost:5173/dailybodh/`.

## Data Regeneration
The offline datasets bundled or lazily fetched by the app are generated from `../docs/data` (shared with the legacy site and APK):
```bash
pnpm prepare-data     # writes src/data/*.json and public/data/** from ../docs/data
```
Re-run it whenever `docs/data/festivals.json`, `rashifal-daily-*.json`, `rashifal-lang.json`, `search-index.json` or `lalkitab-lessons.json` change. The script also regenerates `public/data/lalkitab-lessons.json` with the series/planet/house/Kaalsarp tags used by the Gyan Kosh.

## Tests, Type-check & Production Build
```bash
pnpm test             # vitest: date helpers, Panchang boundaries/end times/night Choghadiya/Hora, Kundali/Gun Milan, festivals, rashifal, search, full backup, numerology
pnpm typecheck        # tsc --noEmit
VITE_BASE=/dailybodh/ pnpm build
pnpm preview
```

## Deploy 100% Free
- **GitHub Pages (current)**: `.github/workflows/deploy-web.yml` installs, type-checks, tests and builds `astro/` with `VITE_BASE=/dailybodh/`, then publishes `dist/` with `/bodh/` (legacy site) and `/download/` (APK manifest) on every push to `main` and after each successful APK build.
- **Vercel / Cloudflare Pages (alternative)**: build command `pnpm build`, output `dist`, root directory `astro/`; for a custom domain set `VITE_BASE=/` (and add a `CNAME` file in `public/` for GitHub Pages).
- **Base path**: every asset and data URL uses `import.meta.env.BASE_URL`, so the same build works at the domain root or any sub-path.
