// Splash Screen with full screen background image
import React, { useEffect, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { Theme } from '../constants/theme';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(onFinish);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      {/* FULL SCREEN BACKGROUND IMAGE */}
      <Image
        source={require('../assets/images/splash-screen.png')}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      {/* Dark Overlay (optional biar teks kebaca) */}
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]} />

      {/* CONTENT */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Image
          source={require('../assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={{ marginTop: Theme.spacing.lg }}>
          <Animated.Text style={styles.appName}>
            Ayo Pukul Aku
          </Animated.Text>
          <Animated.Text style={styles.tagline}>
            Tantang. Bertarung. Menang.
          </Animated.Text>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    width: width,
    height: height,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: StatusBar.currentHeight || 0,
  },
  logo: {
    width: width * 0.35,
    height: width * 0.35,
    maxWidth: 160,
    maxHeight: 160,
  },
  appName: {
    fontSize: Theme.fontSizes.xxxl,
    fontWeight: Theme.fontWeights.bold,
    color: Theme.colors.white,
    textAlign: 'center',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.white,
    textAlign: 'center',
    marginTop: Theme.spacing.sm,
    opacity: 0.9,
  },
});