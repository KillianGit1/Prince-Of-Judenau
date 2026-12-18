#!/usr/bin/env bash
# Baut aus dem Spiel eine Android-App (Capacitor) und erzeugt ./prince-of-judenau.apk
# Läuft in GitHub Actions (siehe .github/workflows/android-apk.yml); lokal nur mit Node 20, Java 17 und Android-SDK.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

node tools/build.mjs

rm -rf .android-build && mkdir -p .android-build/www
cp -r index.html manifest.webmanifest dist vendor assets icons .android-build/www/
rm -f .android-build/www/vendor/qrcode.js            # nur für install.html nötig

cd .android-build
cat > package.json <<'JSON'
{ "name": "prince-of-judenau-android", "version": "1.0.0", "private": true }
JSON
cat > capacitor.config.json <<'JSON'
{
  "appId": "at.judenau.prince",
  "appName": "Prince Of Judenau",
  "webDir": "www",
  "backgroundColor": "#070a10"
}
JSON

npm install --no-audit --no-fund @capacitor/core@6 @capacitor/cli@6 @capacitor/android@6
npx cap add android

# Querformat + Vollbild
MANIFEST=android/app/src/main/AndroidManifest.xml
sed -i '0,/<activity/s//<activity android:screenOrientation="sensorLandscape"/' "$MANIFEST"
STYLES=android/app/src/main/res/values/styles.xml
sed -i '0,/<style name="AppTheme.NoActionBar"[^>]*>/s//&\n        <item name="android:windowFullscreen">true<\/item>/' "$STYLES"

# App-Icon (optional – bei Fehlern wird das Standard-Icon verwendet)
mkdir -p resources && cp ../icons/icon-1024.png resources/icon-only.png
npx --yes @capacitor/assets generate --android --iconBackgroundColor '#0b1220' --iconBackgroundColorDark '#0b1220' || echo "Icon-Erzeugung übersprungen"

npx cap sync android
( cd android && chmod +x gradlew && ./gradlew --no-daemon assembleDebug )

cp android/app/build/outputs/apk/debug/app-debug.apk "$ROOT/prince-of-judenau.apk"
echo "Fertig: $ROOT/prince-of-judenau.apk"
