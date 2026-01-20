// Firebase configuration file
import { FirebaseConfig } from '../types';
import { Platform } from 'react-native';

/*
  Notes:
  - This config file is intentionally only used for web builds (Platform.OS === 'web').
    Native Android/iOS should rely on the platform files:
      - Android: android/app/google-services.json (already present)
      - iOS: add GoogleService-Info.plist to the Xcode project and ensure it's included in the app target
  - Do not initialize a web Firebase app on native platforms when using @react-native-firebase/*.
*/

export const firebaseConfig: FirebaseConfig | undefined =
  Platform.OS === 'web'
    ? {
        apiKey: "AIzaSyBR4QScSCWbtlUDwIVm20SRgNsRAZl-wFc",
        authDomain: "ayopukulaku-a44bb.firebaseapp.com",
        databaseURL: 'https://ayopukulaku-a44bb-default-rtdb.firebaseio.com',
        projectId: "ayopukulaku-a44bb",
        storageBucket: "ayopukulaku-a44bb.firebasestorage.app",
        messagingSenderId: "877193571638",
        appId: "1:877193571638:web:96e7b6789d24365e70d797",
      }
    : undefined;

export function getWebFirebaseConfig(): FirebaseConfig {
  if (!firebaseConfig) {
    throw new Error(
      'Web Firebase config requested on a native platform. Use native config (google-services.json / GoogleService-Info.plist) instead.'
    );
  }
  return firebaseConfig;
}

// Application configuration
export const appConfig = {
  nearbyRadius: 1000, // 1km radius for nearby users
  locationUpdateInterval: 8000, // Update location every 8 seconds
  maxDuelDuration: 30, // 30 minutes max duel duration
  experiencePointsBase: 100, // Base EXP points for winning
  invitationExpiryTime: 5 // 5 minutes for invitation expiry
};