// Login Screen Component (Bahasa Indonesia) - NativeWind
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';

import { useAuth } from '../hooks/useAuth';
import { RootStackParamList } from '../types';
import { Button, Input, Loading } from '../components';
import { Theme } from '../constants/theme';

type LoginScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Login'>;
};

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { login, resetPassword, isLoading, error, clearError } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const validateUsername = (u: string): boolean => {
    // simple username validation: 3-30 chars, alphanumeric and underscores
    const re = /^([a-zA-Z0-9_]){3,30}$/;
    return re.test(u);
  };

  const handleLogin = async () => {
    // Clear previous errors
    setUsernameError('');
    setPasswordError('');
    
    // Validation
    let hasError = false;
    
    if (!username.trim()) {
      setUsernameError('Username wajib diisi');
      hasError = true;
    } else if (!validateUsername(username.trim())) {
      setUsernameError('Username tidak valid (3-30 karakter, huruf/angka/_ saja)');
      hasError = true;
    }
    
    if (!password.trim()) {
      setPasswordError('Kata sandi wajib diisi');
      hasError = true;
    } else if (password.length < 6) {
      setPasswordError('Kata sandi minimal 6 karakter');
      hasError = true;
    }
    
    if (hasError) return;

    // convert username to internal email
    const internalEmail = `${username.trim().toLowerCase()}@ayopukulaku.com`;
    const success = await login(internalEmail, password);

    if (!success && error) {
      Alert.alert('Gagal Masuk', error);
    }
  };

  const handleForgotPassword = async () => {
    if (!username.trim()) {
      Alert.alert('Reset Kata Sandi', 'Mohon masukkan username Anda terlebih dahulu.');
      return;
    }

    const internalEmail = `${username.trim().toLowerCase()}@ayopukulaku.com`;

    Alert.alert(
      'Reset Kata Sandi',
      `Kirim email reset kata sandi ke ${internalEmail}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Kirim',
          onPress: async () => {
            const ok = await resetPassword(internalEmail);
            if (ok) {
              Alert.alert('Berhasil', 'Link reset kata sandi telah dikirim ke email Anda. Silakan periksa kotak masuk dan folder spam.');
            } else {
              Alert.alert('Gagal', 'Tidak dapat mengirim email reset.');
            }
          },
        },
      ]
    );
  };

  const navigateToRegister = () => {
    navigation.navigate('Register');
  };

  useEffect(() => {
    if (error) {
      const timer = setTimeout(clearError, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior="padding"
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Section */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image
                source={require('../assets/images/logo-transparent.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>Ayo Pukul Aku</Text>
            <Text style={styles.subtitle}>
              Masuk ke akun Anda untuk memulai pertarungan
            </Text>
          </View>

          {/* Form Section */}
          <View style={styles.form}>
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            )}

            <Input
              label="Username"
              value={username}
              onChangeText={setUsername}
              placeholder="Masukkan username Anda"
              autoCapitalize="none"
              autoCorrect={false}
              error={usernameError}
              editable={!isLoading}
            />

            <Input
              label="Kata Sandi"
              value={password}
              onChangeText={setPassword}
              placeholder="Masukkan kata sandi"
              isPassword
              autoCapitalize="none"
              error={passwordError}
              editable={!isLoading}
            />

            <TouchableOpacity
              style={styles.forgotPasswordButton}
              onPress={handleForgotPassword}
              disabled={isLoading}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Lupa kata sandi"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.forgotPasswordText}>
                Lupa Kata Sandi?
              </Text>
            </TouchableOpacity>

            <Button
              title="Masuk"
              onPress={handleLogin}
              loading={isLoading}
              disabled={isLoading}
              style={styles.loginButton}
            />
          </View>

          {/* Footer Section */}
          <View style={styles.footer}>
            <Text style={styles.registerPrompt}>
              Belum punya akun?{' '}
            </Text>
            <TouchableOpacity 
              onPress={navigateToRegister}
              disabled={isLoading}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Daftar akun baru"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.registerLink}>Daftar Sekarang</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Loading visible={isLoading} message="Sedang masuk..." overlay />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  
  keyboardAvoid: {
    flex: 1,
  },
  
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: Theme.spacing.lg,
  },
  
  header: {
    alignItems: 'center',
    paddingTop: Theme.spacing.xxl,
    paddingBottom: Theme.spacing.xl,
  },
  
  logoContainer: {
    marginBottom: Theme.spacing.lg,
  },
  
  logo: {
    width: 120,
    height: 120,
  },
  
  title: {
    fontSize: Theme.fontSizes.xxxl,
    fontWeight: Theme.fontWeights.bold,
    color: Theme.colors.primary,
    textAlign: 'center',
    marginBottom: Theme.spacing.sm,
  },
  
  subtitle: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.darkGray,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Theme.spacing.md,
  },
  
  form: {
    flex: 1,
    paddingTop: Theme.spacing.lg,
  },
  
  errorContainer: {
    backgroundColor: Theme.colors.error + '10', // 10% opacity
    borderWidth: 1,
    borderColor: Theme.colors.error + '30', // 30% opacity
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  
  errorText: {
    color: Theme.colors.error,
    fontSize: Theme.fontSizes.sm,
    fontWeight: Theme.fontWeights.medium,
    textAlign: 'center',
  },
  
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.xs,
    marginBottom: Theme.spacing.lg,
  },
  
  forgotPasswordText: {
    color: Theme.colors.primary,
    fontSize: Theme.fontSizes.sm,
    fontWeight: Theme.fontWeights.medium,
  },
  
  loginButton: {
    marginTop: Theme.spacing.sm,
  },
  
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl,
    paddingBottom: Theme.spacing.lg,
  },
  
  registerPrompt: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.darkGray,
  },
  
  registerLink: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.primary,
    fontWeight: Theme.fontWeights.semibold,
  },
});
