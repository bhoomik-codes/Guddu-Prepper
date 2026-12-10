# Release verification

- TypeScript checks and production Vite build.
- Five automated grading/scheduler checks, and content validation across all 22 chapters.
- Mobile Chromium smoke test (390 px, then 414 px): locked subjects, chapter search and assessment mode, objective checking, session resume, notebook rubric, bookmarks, backup import/export, case score, map pin after zoom and resize, and offline navigation after activating the cache.
- Re-run browser smoke locally after building: `npx playwright install chromium` then `node qa/smoke.mjs`. Use `CHROMIUM=/path/to/chromium` for a compatible already-installed browser.
- A physical Android/iOS install was not tested. No timed full paper is included. Area-based map questions use representative pins instead of shaded regions, and the app is not a substitute for an authoritative political map. See `MAP.md` for basis and limitations.
