# Android APK build — 0.12.0

Read `START-HERE-AR.md` first if you are not a developer. It explains the GitHub Desktop workflow and Windows one-click script in Arabic.

## CI build
The workflow `.github/workflows/android-debug-apk.yml` is manually runnable from GitHub Actions. It installs Node 22, JDK 17, Android SDK platform 35/build tools 35.0.0, installs npm dependencies, runs tests, builds Vite assets, creates the Capacitor Android project, syncs assets, runs Gradle `assembleDebug`, verifies the APK exists and uploads it as a 30-day artifact named `Alesawy-Aquaculture-0.12.0-debug-apk`.

## Local Windows build
Run `BUILD-APK-WINDOWS.bat` after installing Node.js LTS, JDK 17, Android Studio and the Android SDK. The script installs npm dependencies, runs tests and build, adds the Android project if absent, syncs Capacitor, assembles debug APK and copies it to the project root as `Alesawy-Aquaculture-debug.apk`.

## Manual commands
```bash
npm install
npm test
npm run build
npx cap add android   # once per checkout
npx cap sync android
cd android
./gradlew assembleDebug
```

## Verification caveat
The development container used to prepare this source package has no Android SDK/Gradle and npm registry access timed out. No APK is included in this ZIP and no APK build is claimed as successful. The first successful CI/local build must be followed by installation and smoke testing on a physical Android device.

## Release signing
The debug APK is suitable for internal testing only. A release APK/AAB requires a publisher-owned signing key and a separate protected signing configuration. Never commit keystore files or passwords.

## Offline data
App assets are packaged locally by Capacitor, but this is not cloud sync. Operational records remain device-local in the current prototype; export and store backups safely.
