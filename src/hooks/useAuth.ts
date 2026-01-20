// Authentication hook for user state management
import { useState, useEffect } from 'react';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import AuthService from '../services/AuthService';
import DatabaseService from '../services/DatabaseService';
import { UserProfile, UserRole, Location } from '../types';
import { useLocationTracking } from './useLocationTracking';

export const useAuth = () => {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { location } = useLocationTracking();

  // Initialize auth state listener
  useEffect(() => {
    const unsubscribe = AuthService.onAuthStateChanged(
      async (firebaseUser) => {
        try {
          setUser(firebaseUser);

          if (firebaseUser) {
            // Get user profile from Firestore
            const profile = await AuthService.getUserProfile(
              firebaseUser.uid
            );
            setUserProfile(profile);

            // Set user online if location is available
            if (profile && location) {
              await DatabaseService.setUserOnline(
                firebaseUser.uid,
                profile.role,
                profile.nickname,
                location
              );
            }
          } else {
            setUserProfile(null);
          }
        } catch (err: any) {
          console.error('Auth state change error:', err);
          setError(err.message);
        } finally {
          setIsLoading(false);
        }
      }
    );

    return unsubscribe;
  }, [location]);

  // Register new user
  const register = async (
    email: string,
    password: string,
    fullName: string,
    nickname: string,
    role: UserRole,
    height: number,
    weight: number
  ): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const profile = await AuthService.registerUser(
        email,
        password,
        fullName,
        nickname,
        role,
        height,
        weight
      );

      console.log('Registered user profile:', profile);

      setUserProfile(profile);
      return true;
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(getErrorMessage(err));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Login user
  const login = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      await AuthService.loginUser(email, password);
      return true;
    } catch (err: any) {
      console.error('Login error:', err);
      setError(getErrorMessage(err));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout user
  const logout = async (): Promise<void> => {
    try {
      setIsLoading(true);
      await AuthService.logoutUser();
    } catch (err: any) {
      console.error('Logout error:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Update user profile
  const updateProfile = async (
    updates: Partial<UserProfile>
  ): Promise<boolean> => {
    try {
      if (!user) return false;

      setError(null);
      await AuthService.updateUserProfile(user.uid, updates);

      if (userProfile) {
        setUserProfile({ ...userProfile, ...updates });
      }

      return true;
    } catch (err: any) {
      console.error('Update profile error:', err);
      setError(err.message);
      return false;
    }
  };

  // Reset password
  const resetPassword = async (email: string): Promise<boolean> => {
    try {
      setError(null);
      await AuthService.resetPassword(email);
      return true;
    } catch (err: any) {
      console.error('Password reset error:', err);
      setError(getErrorMessage(err));
      return false;
    }
  };

  // Update user location
  const updateLocation = async (newLocation: Location): Promise<void> => {
    try {
      if (user && userProfile) {
        await DatabaseService.updateUserLocation(
          user.uid,
          newLocation
        );

        setUserProfile((prev) =>
          prev
            ? {
                ...prev,
                lastKnownLocation: {
                  latitude: newLocation.latitude,
                  longitude: newLocation.longitude,
                  timestamp: new Date(),
                },
              }
            : null
        );
      }
    } catch (err: any) {
      console.error('Error updating location:', err);
    }
  };

  // Helper function to get user-friendly error messages
  const getErrorMessage = (error: any): string => {
    switch (error.code) {
      case 'auth/user-not-found':
        return 'Akun tidak ditemukan. Silakan periksa email Anda.';
      case 'auth/wrong-password':
        return 'Kata sandi salah. Silakan coba lagi.';
      case 'auth/email-already-in-use':
        return 'Email sudah digunakan oleh akun lain.';
      case 'auth/weak-password':
        return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
      case 'auth/invalid-email':
        return 'Format email tidak valid.';
      case 'auth/too-many-requests':
        return 'Terlalu banyak percobaan. Silakan coba lagi nanti.';
      case 'auth/network-request-failed':
        return 'Koneksi internet bermasalah. Silakan periksa koneksi Anda.';
      default:
        return error.message || 'Terjadi kesalahan. Silakan coba lagi.';
    }
  };

  // Clear error
  const clearError = () => setError(null);

  const isFighter = (): boolean =>
    userProfile?.role === 'fighter';

  const isSpectator = (): boolean =>
    userProfile?.role === 'spectator';

  return {
    user,
    userProfile,
    isLoading,
    error,
    register,
    login,
    logout,
    updateProfile,
    resetPassword,
    updateLocation,
    clearError,
    isFighter,
    isSpectator,
    isAuthenticated: !!user,
  };
};
