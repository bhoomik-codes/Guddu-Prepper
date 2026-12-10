# Guddu Prepper for Android

The native app is written entirely in Kotlin and uses Android Views. It packages the same curriculum, question bank and map assets as the web app at build time; no WebView or internet permission is needed. Android 8.0/API 26 or newer is required. Progress is stored locally; use **Settings → Export progress** before switching between preview, stable, or devices.

## Install

Open [GitHub Releases](https://github.com/bhoomik-codes/Guddu-Prepper/releases). Select an Android release and download its .apk, not the web ZIP or source archive. Android may ask you to allow installs from the app that opened the APK. Only install from this repository and check the attached SHA-256 checksum if you want to verify the download. You can turn that Android install permission off afterward.

Preview and stable have different package IDs. They can coexist, but progress does not transfer automatically. Export a JSON backup in one and import it in the other. Preview packages are test builds and should not be relied on for upgrade compatibility.

## Maintain

Open android/ in Android Studio, or install JDK 21 and the Android 36 SDK, then run:

```sh
cd android
./gradlew :app:assembleDebug
```

On Windows use gradlew.bat. Edit question data in the root data/ directory rather than pasting it into the Android project. Validate it at the root with npm ci && npm test && npm run report && npm run build.

### One-time stable signing setup

As repo owner, use a trusted checkout with the GitHub CLI signed in and a JDK on PATH. Run this from the repository root in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-guddu-signing.ps1
```

This generates or reuses a local PKCS12 key, registers two Actions secrets, and adds the expected certificate fingerprint as a repository variable. Keep a private off-device backup of the key, and keep its password separately. Do not commit either one or send them in chat. Losing the original key can prevent Android from installing an update over an installed stable APK.

Open [Actions → Guddu Prepper Android APK](https://github.com/bhoomik-codes/Guddu-Prepper/actions/workflows/android.yml), run from **main**, choose **stable** and use a higher integer version code for each new release. The workflow verifies the package and signing certificate before it publishes the APK and checksum to GitHub Releases.
