# LinguaFlow Android / Google Play

The Android project is generated with Capacitor 8. The package ID is `com.linguaflow.app`, minimum Android is API 24, and compile/target SDK are 36. It keeps the Angular screens and uses native Android Google Credential Manager for Google sign-in. Camera and microphone permissions are declared for the existing recorder.

## Local emulator

1. Install Android Studio 2025.2.1 or later and Android SDK Platform 36. Capacitor 8 requires JDK 21. In Android Studio choose it under **Settings > Build, Execution, Deployment > Build Tools > Gradle > Gradle JDK**. On this Windows setup it is installed at `%LOCALAPPDATA%\Programs\LinguaFlow\jdk21\jdk-21.0.13.1+2`.
2. Start Spring Boot on the computer at port 8080.
3. In this directory run `npm install`, `npm run build`, `npx cap sync android`, then open `android` in Android Studio or run `npm run android:open`.
4. Run on a Google Play emulator image. The Android emulator reaches the host backend at `10.0.2.2:8080`; this address is enabled only for the development network policy. A physical phone needs a reachable HTTPS backend URL.

## Backend URL for a real device and Play release

Set `window.__LINGUAFLOW_API_URL__` in `public/app-config.js` to the deployed HTTPS Spring Boot base URL, for example `https://api.your-domain.example`, then run `npm run android:sync`. Do not ship the default emulator address. The backend must be reachable over HTTPS, and `app.cors.allowed-origins` must include the Capacitor origin `https://localhost` plus any web origins used. Configure it through the Spring environment variable `APP_CORS_ALLOWED_ORIGINS` (comma-separated), for example `https://localhost,https://your-web-domain.example`.

## Google sign-in setup

The app uses the existing **Web OAuth client ID** as `webClientId` and sends its ID token to the existing `/api/auth/google` endpoint. In the same Google Cloud project, create Android OAuth client IDs for:

- Package name `com.linguaflow.app` plus the SHA-1 from Android Studio's Gradle `signingReport` for local debug.
- The Play App Signing SHA-1 from Play Console for the published app.

Keep the existing Web client ID configured in `auth-page.ts`; do not put an Android client ID there. If Google's consent screen is in Testing, add tester accounts. OAuth setup cannot be completed until both signing certificate fingerprints are available.

## Signed Play bundle

Create a private upload keystore and keep it outside Git. Set these environment variables in the build environment (never commit their values):

- `ANDROID_KEYSTORE_PATH`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Then use Android Studio's **Build > Generate Signed Bundle / APK > Android App Bundle**, or run `gradlew.bat bundleRelease` from `android`. Gradle refuses release tasks when the signing variables are missing. Keep a safe backup of the upload keystore.

Before Play Console submission, the publisher still needs to supply a public privacy policy, support contact, app icon and screenshots, content rating, Data safety answers, target audience, and the account-deletion URL/flow required for apps that let users create accounts. Those declarations must reflect the actual production backend, video/audio processing, and configured providers; they cannot be truthfully filled from the local project alone.

## Verification commands

```powershell
npm run build
npx cap sync android
cd android
gradlew.bat assembleDebug
```

`android/app/build/outputs/apk/debug/app-debug.apk` is for local installation/testing. Upload an AAB, not this debug APK, to Google Play.
