# DailyBodh Astro

**Live site (GitHub Pages):** https://devrajai.github.io/dailybodh-astro/ · **Repo:** https://github.com/devrajai/dailybodh-astro

100% **free**, **zero-API**, **zero-server**, **offline-capable** all-in-one Vedic & Esoteric platform built with Vite + React + TypeScript + Tailwind CSS + `astronomy-engine`. Every push to `main` is built and published to GitHub Pages by `.github/workflows/deploy.yml` (free for public repos).

## Features Included (English + Hindi)
- **Unified Profile Vault**: Save multiple family/client profiles in `localStorage` with JSON export/import backup. Switch once to update every module.
- **Vedic Astrology (Kundali)**: Real ephemeris math (`astronomy-engine`) with selectable **Lahiri / Raman / KP** Ayanamsa, **North & South Indian** SVG charts (**D1 Lagna + D9 Navamsha**), planetary table (degrees, Nakshatra, Pada, Retrograde, Combustion, Dignity), **Vimshottari Mahadasha + Antardasha**, Manglik / Kaal Sarp / live Sade Sati, Yogas, and **Ashtakoot Gun Milan (36-point compatibility)**.
- **Daily Panchang & Choghadiya**: Offline sunrise/sunset calculation for 65+ cities, Tithi, Paksha, Nakshatra, Yoga, Karana, Abhijit Muhurat, Rahu Kaal, Yamaganda, Gulika Kaal, and daytime Choghadiya.
- **Lal Kitab**: Fixed-Aries house chart, *Soya Hua* (sleeping) planets, *Rin* (debt) checks, *Varshphal* age focus, and filterable zero-cost practical remedies (*upays*) with Do/Don't cautions.
- **Numerology & Lo Shu Grid**: Dual **Chaldean & Pythagorean** systems, Mulank, Bhagyank, Kua Number, Personal Year/Month/Day, **3×3 Lo Shu Grid** with all 8 Planes/Raj Yogs, missing number balances, Live Name Correction Sandbox, Mobile/Vehicle/House checker, and PNG Story Card download.
- **Guided Interactive Palmistry**: Live SVG palm map (Hand Element, Life/Head/Heart/Fate lines, Mounts) with optional **100% private local photo overlay** (never uploaded anywhere).
- **Vastu Shastra Planner & Compass**: Interactive 9-zone Vastu Purusha Mandala room planner, live harmony score (0–100), renter-friendly no-demolition remedies, and browser `DeviceOrientationEvent` phone compass with manual dial fallback.
- **PWA + Print-to-PDF + WhatsApp Share**: Service worker caching, SEO files (`robots.txt`, `sitemap.xml`), and clean `@media print` stylesheet (no bloated PDF library).
- **Sukhi AI — 5-Year Life, Love & Healing Report** *(new)*: Simple one-window form (date of birth, time, place with automatic time-zone detection) → detailed personal report book: Life Snapshot scores, Heart Map (Moon nature, Venus love style, 7th-house analysis, love language, magnetic aura, bonding pattern, Manglik clarity), Purpose & Career Map, year-by-year 5-year roadmap (Vimshottari Mahadasha–Antardasha + live Saturn/Jupiter/Rahu transits, Transit Strength & Year Outcome scores, Focus Phrase, Increase/Avoid/Growth-Window/Caution-Window action planner), communication scripts, inner-child & self-love practices, breathing/journal routines, zero-cost remedies, mantra and dasha timeline. Print-to-PDF and share as text. 100% offline, deterministic rules — no AI API, no paid data.
- **Sukhi Sathi — Talk & Heal Companion** *(new)*: Private, rule-based emotional-wellness chat (English, Hindi & Gujarati keywords) for anxiety, self-worth, boundaries, relationships, childhood wounds, grief, sleep, anger, career and tough conversations. Personalises replies with your Sukhi report when available, suggests grounding practices, and shows free 24×7 mental-health helplines (Tele-MANAS 14416, KIRAN, AASRA, 112) with crisis-first detection. Chat and reports stay in your browser's `localStorage`.

## Local Development
```bash
pnpm install
pnpm dev
```

## Production Build
```bash
pnpm build
pnpm preview
```

## Deploy 100% Free
- **Vercel**: Push this folder to GitHub → Import repo in Vercel → Framework preset: `Vite`, Build: `pnpm build`, Output: `dist`.
- **Cloudflare Pages**: Connect GitHub repo → Build: `pnpm build`, Output: `dist` (unlimited bandwidth free tier).
- **GitHub Pages**: Already set up — `.github/workflows/deploy.yml` builds with `VITE_BASE=/dailybodh-astro/` and deploys `dist/` on every push to `main`. To use a custom domain (e.g. `astro.dailybodh.com`): add a `CNAME` file in `public/` pointing to the domain, set `VITE_BASE=/` in the workflow, and point the DNS `CNAME` record to `devrajai.github.io`.
