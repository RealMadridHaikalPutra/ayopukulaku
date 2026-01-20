// Utility functions for the application
import { Alert } from 'react-native';
import { Location, UserRole, UserStatus } from '../types';

/* ================= DISTANCE ================= */

const toRadians = (degrees: number): number =>
  degrees * (Math.PI / 180);

export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371000; // meters
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(0, R * c);
};

export const formatDistance = (distance: number): string =>
  distance < 1000
    ? `${Math.round(distance)} m`
    : `${(distance / 1000).toFixed(1)} km`;

export const calculateMidpoint = (
  loc1: Location,
  loc2: Location
): Location => ({
  latitude: (loc1.latitude + loc2.latitude) / 2,
  longitude: (loc1.longitude + loc2.longitude) / 2,
});

/* ================= TIME ================= */

export const formatTimeAgo = (timestamp: number): string => {
  const diff = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Baru saja';
  if (minutes < 60) return `${minutes} menit yang lalu`;
  if (hours < 24) return `${hours} jam yang lalu`;
  return `${days} hari yang lalu`;
};

export const formatDuration = (seconds: number): string => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;

  return h > 0
    ? `${h}:${m.toString().padStart(2, '0')}:${r
        .toString()
        .padStart(2, '0')}`
    : `${m}:${r.toString().padStart(2, '0')}`;
};

/* ================= VALIDATION ================= */

export const validateEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const validatePassword = (
  password: string
): { isValid: boolean; message?: string } => {
  if (password.length < 6)
    return { isValid: false, message: 'Kata sandi minimal 6 karakter' };

  if (!/[a-zA-Z]/.test(password))
    return { isValid: false, message: 'Kata sandi harus mengandung huruf' };

  return { isValid: true };
};

export const validateNickname = (
  nickname: string
): { isValid: boolean; message?: string } => {
  if (nickname.length < 3)
    return { isValid: false, message: 'Minimal 3 karakter' };

  if (nickname.length > 20)
    return { isValid: false, message: 'Maksimal 20 karakter' };

  if (!/^[a-zA-Z0-9_-]+$/.test(nickname))
    return {
      isValid: false,
      message: 'Hanya huruf, angka, _ dan -',
    };

  return { isValid: true };
};

/* ================= ROLE & STATUS ================= */

export const getRoleDisplayName = (role: UserRole): string =>
  role === 'fighter'
    ? 'Petarung'
    : role === 'spectator'
    ? 'Penonton'
    : 'Tidak Diketahui';

export const getRoleDescription = (role: UserRole): string =>
  role === 'fighter'
    ? 'Bertarung dan menantang lawan'
    : role === 'spectator'
    ? 'Menyaksikan dan merekam pertandingan'
    : '';

export const getStatusDisplayName = (status: UserStatus): string =>
  status === 'online'
    ? 'Tersedia'
    : status === 'in-match'
    ? 'Dalam Pertandingan'
    : 'Tidak Aktif';

/* ================= EXPERIENCE ================= */

export const calculateExpGain = (
  isWinner: boolean,
  opponentLevel: number,
  matchDuration: number
): number => {
  const base = 100;
  const win = isWinner ? 1 : 0.3;
  const opponent = 1 + Math.max(0, opponentLevel) * 0.1;
  const duration = Math.min(1.5, 1 + matchDuration / 600);

  return Math.floor(base * win * opponent * duration);
};

export const calculateLevel = (exp: number): number =>
  Math.floor(Math.max(0, exp) / 500) + 1;

export const getExpToNextLevel = (exp: number): number => {
  const level = calculateLevel(exp);
  return level * 500 - exp;
};

/* ================= ALERT ================= */

export const showError = (
  title: string,
  message: string,
  onPress?: () => void
): void => {
  Alert.alert(title, message, [{ text: 'OK', onPress }]);
};

export const showConfirmation = (
  title: string,
  message: string,
  onConfirm: () => void,
  onCancel?: () => void
): void => {
  Alert.alert(title, message, [
    { text: 'Batal', style: 'cancel', onPress: onCancel },
    { text: 'OK', onPress: onConfirm },
  ]);
};

/* ================= FILE ================= */

export const formatFileSize = (bytes: number): string => {
  if (bytes <= 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${(bytes / k ** i).toFixed(2)} ${sizes[i]}`;
};

/* ================= HELPERS ================= */

export const generateRandomId = (): string =>
  Math.random().toString(36).slice(2, 11);

/* ================= PERFORMANCE ================= */

// React Native SAFE debounce
export const debounce = <T extends (...args: any[]) => void>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout>;

  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const throttle = <T extends (...args: any[]) => void>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle = false;

  return (...args) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/* ================= UI HELPERS ================= */

export const showAlert = (title: string, message: string, onPress?: () => void) => {
  Alert.alert(title, message, onPress ? [{ text: 'OK', onPress }] : undefined);
};

export const showConfirmAlert = (
  title: string,
  message: string,
  onConfirm: () => void,
  onCancel?: () => void
) => {
  Alert.alert(
    title,
    message,
    [
      { text: 'Batal', style: 'cancel', onPress: onCancel },
      { text: 'OK', onPress: onConfirm },
    ]
  );
};

/* ================= STATUS HELPERS ================= */

export const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'online':
      return '#10b981'; // green
    case 'offline':
      return '#6b7280'; // gray
    case 'in-match':
      return '#dc2626'; // red
    case 'waiting':
      return '#f59e0b'; // amber
    default:
      return '#6b7280';
  }
};

export const getRoleIcon = (role: UserRole): string => {
  return role === 'fighter' ? '🥊' : '👁️';
};

export const getRoleLabel = (role: UserRole): string => {
  return role === 'fighter' ? 'Petarung' : 'Penonton';
};

/* ================= ERROR HANDLING ================= */

export const getFirebaseErrorMessage = (errorCode: string): string => {
  switch (errorCode) {
    case 'auth/user-not-found':
      return 'Pengguna tidak ditemukan';
    case 'auth/wrong-password':
      return 'Kata sandi salah';
    case 'auth/email-already-in-use':
      return 'Email sudah digunakan';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah';
    case 'auth/invalid-email':
      return 'Format email tidak valid';
    case 'auth/network-request-failed':
      return 'Gagal terhubung ke server';
    default:
      return 'Terjadi kesalahan yang tidak diketahui';
  }
};
