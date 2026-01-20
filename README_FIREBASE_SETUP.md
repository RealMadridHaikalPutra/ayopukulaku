Firebase native setup (Android & iOS)

If you see CONFIGURATION_NOT or similar errors during auth (e.g. `CONFIGURATION_NOT_FOUND`), the native Firebase configuration files are missing or the Email/Password sign-in method is not enabled.

Steps to fix:

1) Android: add `google-services.json`
   - Open Firebase Console > Project settings > Your apps > Android app.
   - Download `google-services.json` and place it at `android/app/google-services.json`.
   - Confirm `apply plugin: 'com.google.gms.google-services'` exists in `android/app/build.gradle` and `classpath 'com.google.gms:google-services:VERSION'` in `android/build.gradle`.

2) iOS: add `GoogleService-Info.plist`
   - Open Firebase Console > Project settings > Your apps > iOS app.
   - Download `GoogleService-Info.plist` and add it to Xcode under `Runner` or your app target.

3) Enable Email/Password in Firebase Auth
   - In Firebase Console > Authentication > Sign-in method, enable "Email/Password".

4) Rebuild the native app
   - After adding native config files, clean and rebuild the app so the native layers pick up the files:

   For Android (Windows):
   ```bash
   cd android
   gradlew clean
   cd ..
   npx react-native run-android
   ```

   For iOS (macOS):
   - Open Xcode, add the plist, then Product > Clean Build Folder, then run.

5) Metro cache
   - If you still see issues, restart the Metro bundler and clear cache:
   ```bash
   npx react-native start --reset-cache
   ```

If you cannot add the native files (for CI or quick dev), ensure your JS `firebaseConfig` (in `src/config/firebase.ts`) has the correct values and note that some Firebase features still require the native files.

If problems persist, copy the exact error (including `error.code`) and provide it here so I can help further.