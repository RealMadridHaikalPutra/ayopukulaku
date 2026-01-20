/**
 * Ayo Pukul Aku - Location-based Duel System
 * A React Native prototype application for educational purposes
 * 
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';
import { firebaseConfig } from './src/config/firebase';

// Import Firebase
import firebase from '@react-native-firebase/app';

function App(): React.JSX.Element {
  useEffect(() => {
    // Global JS error handler to capture uncaught exceptions in Metro/logcat
    // (for debugging only; remove or forward to a logging service in production)
    // @ts-ignore
    if (global && (global as any).ErrorUtils && typeof (global as any).ErrorUtils.setGlobalHandler === 'function') {
      // @ts-ignore
      (global as any).ErrorUtils.setGlobalHandler((error: any, isFatal: boolean) => {
        console.error('Global JS error caught (ErrorUtils):', { isFatal, error });
      });
    }
    // Only initialize the web Firebase app manually. Native Android/iOS
    // will use google-services.json / GoogleService-Info.plist via
    // @react-native-firebase autoinit — do not call initializeApp on native.
    if (Platform.OS === 'web') {
      if (!firebase.apps.length) {
        if (firebaseConfig) {
          firebase.initializeApp(firebaseConfig);
          console.log('Firebase initialized successfully (web)');
        } else {
          console.warn('Firebase web config not found; skipping initialization');
        }
      }
    } else {
      console.log('Using native Firebase configuration (google-services.json / GoogleService-Info.plist)');
    }
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor="#dc2626"
          translucent={Platform.OS === 'android'}
        />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;