# Guddu Prepper

An independent study companion for **CBSE Class 10 Social Science (087), 2026–27**. Learn a concept, write longer answers on paper, check them against the marking points, and revisit what you missed. English-first; no account, tracking, or cloud storage.

## Android app
Open [GitHub Releases](https://github.com/bhoomik-codes/Guddu-Prepper/releases) and choose the Android APK. Guddu Prepper is a native Kotlin app for Android 8.0+, not a website shortcut. Its lessons, questions and map work are bundled for offline use. See [Android installation, maintenance and signing](docs/ANDROID.md).

## Run the web release
1. Download `Guddu-Prepper-web.zip` from GitHub Releases and extract it.
2. The prebuilt `app/` folder can be hosted on any HTTPS static host. For local use: from the extracted folder, run `python -m http.server 4173 --bind 127.0.0.1 --directory app`, then open [localhost:4173](http://localhost:4173).
3. On a phone, open the HTTPS app and use **Add to Home Screen** or **Install app** in your browser. Open it once online and wait for **Offline cache ready** in Settings. This is a browser-installable PWA, not an APK. Export your progress before changing devices or clearing browser data.

## Develop
`npm ci` · `npm run dev` · `npm test` · `npm run report` · `npm run build`

The React/TypeScript app uses Zod for content validation and Dexie/IndexedDB for local study history. Android and web use the same four JSON curriculum files, with stable identifiers and explicit scope tags. Exam settings are versioned separately. See [product and source notes](docs/PRD.md), [coverage report](docs/COVERAGE.md), [question-bank sources and counting rules](docs/QUESTION-BANK.md), and [map sources and limitations](docs/MAP.md).

## Scope
Board Prep is the default. Select All Syllabus for school-only chapters and project guidance. Map practice is schematic and is not an official answer key. No learner photos, accounts, or handwriting uploads are used.
