# Guddu Prepper for Android

An Android 8.0+ app written in Kotlin. Android Views handle navigation and lessons/practice; an Android Canvas handles the tap-to-place map. It contains no WebView, backend, login, or Internet permission. The app can study offline from its first launch. The optional source-reference link opens externally.

## Build and maintain

1. Open this `android/` directory in Android Studio, or install JDK 21 and Android SDK 36.
2. Run `./gradlew :app:assembleDebug` (`gradlew.bat :app:assembleDebug` on Windows). The APK is in `app/build/outputs/apk/debug/`; preview package is `com.gudduprepper.app.preview`.
3. To publish from GitHub, use **Actions → Guddu Prepper Android APK → Run workflow**. Use a new Android tag/version, increase the Android version code, and choose the intended distribution. Do not treat a preview as the updateable stable APK.

The same repository-root `data/` JSON is packaged by both web and Android. Edit those files rather than adding a second bank. Keep item IDs stable: attempts, bookmarks and review schedules are keyed by ID. Android merges a compatible web JSON backup explicitly in Settings; different installs do not automatically sync. Where the newer attempt is known, importing an older one does not overwrite it.

The PNG files under `app/src/main/assets/` are raster renderings of the repo's own `public/india.svg` and `public/allegories.svg`; preserve the aspect ratio/viewBox relationship if regenerating. For example, with CairoSVG installed, render India with `cairosvg public/india.svg --scale 3 --background white -o android/app/src/main/assets/india-map.png` and the allegories with scale 2 at repo root. The map's coordinates and tolerances are defined in `data/map.json`.

## Distribution

- Preview and stable have different app IDs and are allowed to coexist. The CI preview uses that runner's debug certificate; to replace a preview built using a different certificate, export progress, uninstall the old preview, install the new one, and import the backup.
- Stable uses `com.gudduprepper.app`. Store the PKCS#12 signing key securely outside Git and back it up; use the same key and a larger version code for later releases. Production signing is checked against the configured certificate fingerprint. The repo workflow expects `GUDDU_SIGNING_KEY_B64`, `GUDDU_SIGNING_PASSWORD` and `GUDDU_CERT_SHA256` (a repository variable, without colons). The key alias is `guddu`. Never paste the private key or password into an issue or chat.
- To test as a user: install the release APK once on Android, toggle airplane mode, open a chapter, answer an MCQ, self-mark a written answer, and place a map pin. Force stop and reopen to check a saved bookmark and review progress. Export a backup before uninstalling a preview.
