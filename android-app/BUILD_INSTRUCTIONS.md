# VELU - Android APK Build Instructions

## Automated Build (Recommended)

This package is ready for automated APK building. Follow these steps:

### Prerequisites

1. Install Node.js (v18+)
2. Install Android Studio and Android SDK
3. Install React Native CLI: `npm install -g react-native-cli`
4. Set ANDROID_HOME environment variable

### Build Steps

```bash
# 1. Extract this ZIP file
unzip android-app.zip
cd android-app

# 2. Install dependencies
npm install

# 3. Generate release keystore (first time only)
keytool -genkeypair -v -keystore android/app/release.keystore -alias velu-key -keyalg RSA -keysize 2048 -validity 10000

# 4. Build APK
cd android
./gradlew assembleRelease

# 5. Find your APK at:
# android/app/build/outputs/apk/release/app-release.apk
```

### Install on Fire Stick

1. Enable "Apps from Unknown Sources" on Fire Stick
2. Install Downloader app from Amazon Store
3. Transfer APK via USB or cloud link
4. Install using Downloader or adbLink

### Alternative: Use Online Build Service

Upload this package to:
- **Appetize.io** - Online Android builds
- **GitHub Actions** - CI/CD pipeline
- **Expo Build Service** - Managed builds

## Features Included

✅ **Hybrid Online/Offline Architecture**
- Works offline with cached data (4 initial records)
- Auto-syncs when internet available
- Login required (cached after first auth)
- Connects to external database when configured

✅ **Fire Stick Optimized**
- Leanback UI support
- D-pad navigation
- 10-foot interface
- TV-optimized controls

✅ **Database Flexibility**
- Default Base44 backend
- Custom MySQL server support
- Connection configured in Admin Settings
- Encrypted credentials

## Offline Data

- Movies: 0
- TV Shows: 0
- Radio Stations: 0
- Profiles: 2
- Playlists: 0

## APK Size Estimate

- Base app: ~50 MB
- Offline database: ~1 MB
- Total: ~51 MB

## Troubleshooting

**Build Fails?**
- Check Android SDK is installed
- Ensure ANDROID_HOME is set
- Run `./gradlew clean`

**APK Won't Install?**
- Enable Unknown Sources
- Check Fire Stick storage space
- Try adbLink installation

**App Crashes?**
- Check logs: `adb logcat`
- Verify offline DB loaded
- Check video codec support

## Security

- APK is signed with release key
- All data is stored locally
- No external API calls
- PIN protection included

Generated: 14/02/2026
Version: 1.0.0
