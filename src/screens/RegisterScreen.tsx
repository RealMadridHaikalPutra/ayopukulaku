// Register Screen Component with Role Selection (Bahasa Indonesia)
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';

import { useAuth } from '../hooks/useAuth';
import { UserRole, RootStackParamList } from '../types';
import { Theme } from '../constants/theme';
import { Button, Input, Loading } from '../components';

type RegisterScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Register'>;
};

type RegisterForm = {
  fullName: string;
  nickname: string;
  username: string;
  password: string;
  confirmPassword: string;
  height: string;
  weight: string;
  role: UserRole;
};

type FormErrors = {
  fullName?: string;
  nickname?: string;
  username?: string;
  password?: string;
  confirmPassword?: string;
  height?: string;
  weight?: string;
};

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const { register, isLoading, error, clearError } = useAuth();

  const [formData, setFormData] = useState<RegisterForm>({
    fullName: '',
    nickname: '',
    username: '',
    password: '',
    confirmPassword: '',
    height: '',
    weight: '',
    role: 'fighter',
  });

  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const updateForm = <K extends keyof RegisterForm>(
    key: K,
    value: RegisterForm[K]
  ) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    // Clear error for this field when user starts typing
    if (formErrors[key as keyof FormErrors]) {
      setFormErrors(prev => ({ ...prev, [key]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const errors: FormErrors = {};
    let isValid = true;

    // Full name validation
    if (!formData.fullName.trim()) {
      errors.fullName = 'Nama lengkap wajib diisi';
      isValid = false;
    } else if (formData.fullName.trim().length < 2) {
      errors.fullName = 'Nama lengkap minimal 2 karakter';
      isValid = false;
    }

    // Nickname validation  
    if (!formData.nickname.trim()) {
      errors.nickname = 'Julukan wajib diisi';
      isValid = false;
    } else if (formData.nickname.trim().length < 2) {
      errors.nickname = 'Julukan minimal 2 karakter';
      isValid = false;
    }

    // Username validation
    if (!formData.username.trim()) {
      errors.username = 'Username wajib diisi';
      isValid = false;
    } else if (formData.username.trim().length < 3) {
      errors.username = 'Username minimal 3 karakter';
      isValid = false;
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username.trim())) {
      errors.username = 'Username hanya boleh huruf, angka, dan underscore';
      isValid = false;
    }

    // Password validation
    if (!formData.password) {
      errors.password = 'Kata sandi wajib diisi';
      isValid = false;
    } else if (formData.password.length < 6) {
      errors.password = 'Kata sandi minimal 6 karakter';
      isValid = false;
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Konfirmasi kata sandi wajib diisi';
      isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok';
      isValid = false;
    }

    // Physical data validation (only for fighters)
    if (formData.role === 'fighter') {
      const height = Number(formData.height);
      const weight = Number(formData.weight);

      if (!formData.height.trim() || isNaN(height) || height < 120 || height > 250) {
        errors.height = 'Tinggi badan harus antara 120-250 cm';
        isValid = false;
      }

      if (!formData.weight.trim() || isNaN(weight) || weight < 30 || weight > 200) {
        errors.weight = 'Berat badan harus antara 30-200 kg';
        isValid = false;
      }
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    const success = await register(
      `${formData.username.trim().toLowerCase()}@ayopukulaku.com`,
      formData.password,
      formData.fullName.trim(),
      formData.nickname.trim(),
      formData.role,
      formData.role === 'fighter' ? Number(formData.height) : 0,
      formData.role === 'fighter' ? Number(formData.weight) : 0
    );

    if (success) {
      Alert.alert(
        'Pendaftaran Berhasil',
        'Akun berhasil dibuat. Selamat bergabung di Ayo Pukul Aku!',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } else if (error) {
      Alert.alert('Gagal Mendaftar', error);
    }
  };

  const navigateToLogin = () => {
    navigation.navigate('Login');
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
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image
                source={require('../assets/images/logo-transparent.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>Daftar Akun Baru</Text>
            <Text style={styles.subtitle}>
              Bergabunglah dengan komunitas petarung dan penonton
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            )}

            {/* Role Selection */}
            <View style={styles.roleSection}>
              <Text style={styles.sectionLabel}>Pilih Peran Anda</Text>
              <View style={styles.roleContainer}>
                <TouchableOpacity
                  style={[
                    styles.roleCard,
                    formData.role === 'fighter' && styles.roleCardActive,
                  ]}
                  onPress={() => updateForm('role', 'fighter')}
                  disabled={isLoading}
                  activeOpacity={0.8}
                >
                  <View style={styles.roleHeader}>
                    <Text style={styles.roleEmoji}>🥊</Text>
                    <Text style={[
                      styles.roleTitle,
                      formData.role === 'fighter' && styles.roleTitleActive,
                    ]}>
                      Petarung
                    </Text>
                  </View>
                  <Text style={styles.roleDesc}>
                    Bertarung melawan lawan dan raih kemenangan
                  </Text>
                  <View style={[
                    styles.roleCheckbox,
                    formData.role === 'fighter' && styles.roleCheckboxActive,
                  ]}>
                    {formData.role === 'fighter' && (
                      <Text style={styles.roleCheckmark}>✓</Text>
                    )}
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleCard,
                    formData.role === 'spectator' && styles.roleCardActive,
                  ]}
                  onPress={() => updateForm('role', 'spectator')}
                  disabled={isLoading}
                  activeOpacity={0.8}
                >
                  <View style={styles.roleHeader}>
                    <Text style={styles.roleEmoji}>👁️</Text>
                    <Text style={[
                      styles.roleTitle,
                      formData.role === 'spectator' && styles.roleTitleActive,
                    ]}>
                      Penonton
                    </Text>
                  </View>
                  <Text style={styles.roleDesc}>
                    Saksikan pertarungan dan berikan penilaian
                  </Text>
                  <View style={[
                    styles.roleCheckbox,
                    formData.role === 'spectator' && styles.roleCheckboxActive,
                  ]}>
                    {formData.role === 'spectator' && (
                      <Text style={styles.roleCheckmark}>✓</Text>
                    )}
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* Personal Information */}
            <Text style={styles.sectionLabel}>Data Pribadi</Text>
            
            <Input
              label="Nama Lengkap"
              value={formData.fullName}
              onChangeText={(text: string) => updateForm('fullName', text)}
              placeholder="Contoh: Ahmad Budi Santoso"
              autoCapitalize="words"
              error={formErrors.fullName}
              editable={!isLoading}
            />

            <Input
              label="Julukan/Nama Panggilan"
              value={formData.nickname}
              onChangeText={(text: string) => updateForm('nickname', text)}
              placeholder="Contoh: Si Jagoan"
              autoCapitalize="words"
              error={formErrors.nickname}
              editable={!isLoading}
            />

            <Input
              label="Username"
              value={formData.username}
              onChangeText={(text: string) => updateForm('username', text)}
              placeholder="Contoh: ahmad_budi"
              autoCapitalize="none"
              error={formErrors.username}
              editable={!isLoading}
            />

            <Input
              label="Kata Sandi"
              value={formData.password}
              onChangeText={(text: string) => updateForm('password', text)}
              placeholder="Minimal 6 karakter"
              isPassword
              autoCapitalize="none"
              error={formErrors.password}
              editable={!isLoading}
            />

            <Input
              label="Konfirmasi Kata Sandi"
              value={formData.confirmPassword}
              onChangeText={(text: string) => updateForm('confirmPassword', text)}
              placeholder="Ulangi kata sandi"
              isPassword
              autoCapitalize="none"
              error={formErrors.confirmPassword}
              editable={!isLoading}
            />

            {/* Physical Data (Fighter Only) */}
            {formData.role === 'fighter' && (
              <>
                <Text style={styles.sectionLabel}>Data Fisik (Petarung)</Text>
                
                <View style={styles.physicalDataRow}>
                  <View style={styles.physicalDataItem}>
                    <Input
                      label="Tinggi (cm)"
                      value={formData.height}
                      onChangeText={(text: string) => updateForm('height', text)}
                      placeholder="170"
                      keyboardType="numeric"
                      error={formErrors.height}
                      editable={!isLoading}
                    />
                  </View>
                  
                  <View style={styles.physicalDataItem}>
                    <Input
                      label="Berat (kg)"
                      value={formData.weight}
                      onChangeText={(text: string) => updateForm('weight', text)}
                      placeholder="70"
                      keyboardType="numeric"
                      error={formErrors.weight}
                      editable={!isLoading}
                    />
                  </View>
                </View>
              </>
            )}

            <Button
              title="Daftar"
              onPress={handleRegister}
              loading={isLoading}
              disabled={isLoading}
              style={styles.registerButton}
            />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.loginPrompt}>
              Sudah punya akun?{' '}
            </Text>
            <TouchableOpacity 
              onPress={navigateToLogin}
              disabled={isLoading}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Masuk ke akun yang sudah ada"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.loginLink}>Masuk Sekarang</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Loading visible={isLoading} message="Mendaftar akun..." overlay />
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
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.lg,
  },
  
  logoContainer: {
    marginBottom: Theme.spacing.md,
  },
  
  logo: {
    width: 100,
    height: 100,
  },
  
  title: {
    fontSize: Theme.fontSizes.xxl,
    fontWeight: Theme.fontWeights.bold,
    color: Theme.colors.primary,
    textAlign: 'center',
    marginBottom: Theme.spacing.xs,
  },
  
  subtitle: {
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.darkGray,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: Theme.spacing.md,
  },
  
  form: {
    flex: 1,
    paddingBottom: Theme.spacing.lg,
  },
  
  errorContainer: {
    backgroundColor: Theme.colors.error + '10',
    borderWidth: 1,
    borderColor: Theme.colors.error + '30',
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
  
  sectionLabel: {
    fontSize: Theme.fontSizes.lg,
    fontWeight: Theme.fontWeights.semibold,
    color: Theme.colors.dark,
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },
  
  roleSection: {
    marginBottom: Theme.spacing.md,
  },
  
  roleContainer: {
    flexDirection: 'column',
    gap: 12,
  },
  
  roleCard: {
    backgroundColor: Theme.colors.white,
    borderWidth: 2,
    borderColor: Theme.colors.border,
    borderRadius: 16,
    padding: 20,
    position: 'relative',
    ...Theme.shadows.small,
  },
  
  roleCardActive: {
    borderColor: Theme.colors.primary,
    backgroundColor: Theme.colors.primary + '05',
    ...Theme.shadows.medium,
  },
  
  roleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  
  roleEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  
  roleTitle: {
    fontSize: Theme.fontSizes.lg,
    fontWeight: Theme.fontWeights.bold,
    color: Theme.colors.dark,
    flex: 1,
  },
  
  roleTitleActive: {
    color: Theme.colors.primary,
  },
  
  roleDesc: {
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.mediumGray,
    lineHeight: 20,
    marginBottom: 4,
  },
  
  roleCheckbox: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Theme.colors.border,
    backgroundColor: Theme.colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  roleCheckboxActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  
  roleCheckmark: {
    color: Theme.colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  
  physicalDataRow: {
    flexDirection: 'row',
    marginHorizontal: -Theme.spacing.sm,
  },
  
  physicalDataItem: {
    flex: 1,
    marginHorizontal: Theme.spacing.sm,
  },
  
  registerButton: {
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },
  
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Theme.spacing.lg,
    paddingBottom: Theme.spacing.md,
  },
  
  loginPrompt: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.darkGray,
  },
  
  loginLink: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.primary,
    fontWeight: Theme.fontWeights.semibold,
  },
});
