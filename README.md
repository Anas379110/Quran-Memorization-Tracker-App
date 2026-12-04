# مُثابَر (Muthabar) — Quran Memorization & Mistake Tracking Web App

A mobile-first progressive web app (PWA) for reading the Holy Quran, tracking memorization progress, and following up on recitation mistakes with spaced-repetition review — fully offline after first load.

## Live

**https://anas379110.github.io/Quran-Memorization-Tracker-App/**

Static hosting via GitHub Pages (`docs/` folder on `main`).

## Install
- **Android APK:** https://github.com/Anas379110/Quran-Memorization-Tracker-App/releases/latest/download/muthabar.apk (debug-signed: allow installing from this source). Built by the `android-apk` workflow (Capacitor) on every `v*` tag.
- **PWA:** open the live site and use the "Install" button in the app (or the browser's install option). Works offline after the first load.

## Features

- **4 screens in a 430px app frame** that mimics a native iOS/Android app: Home, Quran, Library, Review
- **Home** — live clock, Hijri (Islamic Umalqura) date alongside the Gregorian date, memorization stats and overall progress toward all 6,236 verses
- **Quran** — the complete Quran: all 114 surahs / 6,236 verses in Uthmani script, with surah metadata (Meccan/Medinan, verse count) and live search
- **Verse reader** — one verse per card, optional English translation toggle (Hilali–Khan), per-verse actions, back navigation, deep links (`#reader=36`)
- **Memorization tracking** — mark any verse as memorized; per-surah progress bars in the Library
- **Mistake tracking** — record recitation mistakes (tajweed, hesitation, word substitution, other) with notes per verse
- **Spaced-repetition review** — mistakes are scheduled on 1, 3, 7, 14, 30-day stages; the Review screen walks through everything due
- **Offline-first PWA** — service worker caches the app shell and full Quran data (~3.5 MB); installable on phones
- **All data stays on the device** (IndexedDB) — no account, no server, no tracking

## Tech

HTML5 · CSS3 · Vanilla JavaScript · PWA · Service Worker · IndexedDB · GitHub Pages (static hosting)

## Data sources

- Arabic text (Uthmani script) and surah metadata: [Tanzil](https://tanzil.net) via [risan/quran-json](https://github.com/risan/quran-json) (MIT)
- English translation: The Noble Qur'an (Hilali–Khan) via [QuranEnc](https://quranenc.com) / risan/quran-json
- Hijri date: native `Intl.DateTimeFormat` with the `islamic-umalqura` calendar

## Run locally

```bash
cd docs && python3 -m http.server 8080
# open http://localhost:8080
```

## Structure

```
docs/
├── index.html            app shell (4 screens + reader + mistake sheet)
├── css/app.css           430px app-frame design, RTL Arabic UI
├── js/db.js              IndexedDB layer (memorized verses, mistakes, review stages)
├── js/app.js             routing, screens, reader, review engine
├── sw.js                 offline service worker
├── manifest.webmanifest  installable PWA manifest
├── icons/                app icons
└── data/                 quran-ar.json · quran-en.json · chapters.json
```

## Run with Docker

The app is a static PWA (everything lives in `docs/`). `docker compose up --build` serves it with nginx on http://localhost:8080 — no build step, no backend. The image build is tested in CI on every push (see the `docker` workflow).

## Roadmap (future development, not started)
- Quran: future improvements alongside the Dar Al-Quran website, keeping the web app and the APK in sync.
- Signed release APK.
