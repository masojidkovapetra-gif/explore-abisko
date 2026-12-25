# Explore Abisko

A minimalist, mobile-first Progressive Web App (PWA) built with **React + Vite + TypeScript + Tailwind CSS** and **Cloudflare Pages Functions** for visitors exploring Abisko, Swedish Lapland (`68.35° N, 18.83° E`).

## Features
- **Today (Live Arctic Hub):** Seasonal Lake Torneträsk & Lapporten hero photography, live MET Norway temperature, wind chill & 3-day forecast, dynamic layering advice, `suncalc` 68.35° N daylight/twilight bar, **4-Season Switcher (Winter · Spring · Summer · Autumn)** that adapts colors and photos across the app, live Aurora status strip, and saved **My Abisko** bookmarks.
- **Aurora (Full Abisko Aurora Built In):** Living Arctic sky hero, plain-English **Go / Wait** 3-second verdict, compass dial, MET Norway Low/Mid/High clouds, Moon phase, expandable NOAA SWPC telemetry, 8 walkable aurora viewpoints + offline map, device Photo Guide, and Sky Guide with Blue Hole explainer.
- **Do (Hikes, Ski, Activities & Nature):**
  - **12 Curated Hikes & Local Lakes** including local gems **Stornabben Promontory**, **Lake Njakajaure & Marble Quarry**, **Abisko Canyon & Delta**, **Nissunjåkka Canyon**, **Torneträsk Driftwood Shore**, **Silverfallet**, **Kårsafallen**, **Mt. Njullá**, **Kungsleden**, **Trollsjön**, and **Lapporten (Paddus)**.
  - **Ski & Snow:** Nuolja Off-Piste, Cross-Country trails, Björkliden, Riksgränsen, and Swedish avalanche forecast link.
  - **Activities:** Aurora Sky Station, Husky Safari, Sauna & Ice Plunge, Ice Climbing, Ice Fishing, Snowshoeing, Snowmobiling, and Midnight Sun lake tours.
  - **Nature & Park Rules:** Strict Abisko National Park rules (no drones, designated camp sites, dogs on leash), Arctic wildlife spotting guide, and Sámi heritage notes.
  - **Unified Offline Valley Map:** Toggleable vector layers for *Hikes & Lakes*, *Stay*, *Eat*, *Train*, and *Aurora*.
- **Stay & Eat:** Grouped clearly by **Abisko Turiststation**, **Abisko Östra**, and **Björkliden** — including Restaurant Kungsleden, Bistro Storstugan, Brasserie Fjällköket, Godisfabriken Supermarket, Systembolaget tip, and local accommodations.
- **Plan (Transport, Seasons & Safety):** Prominent **Abisko Östra vs. Abisko Turiststation** station guide, SJ Night Train / Vy Arctic Train / Kiruna Airport / E10 driving, photo-driven **4-Season Explorer**, checkable offline **Packing Checklist**, and `112` / Torneträsk ice safety notes.
- **Season-Adaptive Nordic Palette & Offline PWA:** Distinct seasonal color palettes and photography for **Winter** (Polar Blue-Hour), **Spring** (Glacial Cerulean), **Summer** (Birch Emerald & Midnight Sun Gold), and **Autumn** (Ruska Copper & Crimson), seamlessly shifting to **Arctic Night** inside the Aurora tab + 1-tap **Dark / Red Night Vision** toggle.

## Live Data (Cloudflare Pages Functions)
- `GET /api/weather` (`functions/api/weather.ts`) — MET Norway Locationforecast 2.0 (`lat=68.355&lon=18.784`) with hourly clouds, 3-day daily forecast, 15-minute Cloudflare Edge cache, and safe fallback.
- `GET /api/aurora` (`functions/api/aurora.ts`) — NOAA SWPC live RTSW solar wind (`Bz`, `Bt`, `speed`) & planetary `Kp`, 5-minute Cloudflare Edge cache, and safe fallback.

## Deploy to Cloudflare Pages (from GitHub)
1. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your `explore-abisko` GitHub repository.
3. Use these build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy** — Cloudflare builds the React PWA and deploys `functions/api/*` on `https://explore-abisko.pages.dev`.

## Local Development
```bash
npm install
npm run dev       # React frontend (Vite)
npm run build     # Type-check & production build to dist/
```
