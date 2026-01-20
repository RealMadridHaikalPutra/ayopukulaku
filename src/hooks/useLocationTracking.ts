import { useState, useEffect, useRef } from 'react';
import { PermissionsAndroid, Platform, Alert } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { Location, LocationPermissionStatus } from '../types';
import { appConfig } from '../config/firebase';

/* ======================================================
   LOGGER
====================================================== */
const log = (context: string, data?: any) => {
  const time = new Date().toISOString();
  console.log(`[${time}] [LocationTracking] ${context}`, data ?? '');
};

const logError = (context: string, error: any) => {
  const time = new Date().toISOString();
  console.error(`[${time}] [LocationTracking][ERROR] ${context}`, {
    message: error?.message,
    code: error?.code,
    stack: error?.stack,
  });
};

/* ======================================================
   HOOK
====================================================== */
export const useLocationTracking = () => {
  const [location, setLocation] = useState<Location | null>(null);
  const [permissionStatus, setPermissionStatus] =
    useState<LocationPermissionStatus>({
      granted: false,
      accuracy: 'none',
    });
  const [isTracking, setIsTracking] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const watchId = useRef<number | null>(null);

  /* ======================================================
     PERMISSION
  ====================================================== */
  const requestLocationPermission = async (): Promise<boolean> => {
    log('Requesting location permission');

    try {
      if (Platform.OS === 'android') {
        const fine = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );

        if (fine === PermissionsAndroid.RESULTS.GRANTED) {
          log('Fine location granted');
          setPermissionStatus({ granted: true, accuracy: 'fine' });
          return true;
        }

        const coarse = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION
        );

        if (coarse === PermissionsAndroid.RESULTS.GRANTED) {
          log('Coarse location granted');
          setPermissionStatus({ granted: true, accuracy: 'coarse' });
          return true;
        }

        log('Location permission denied');
        setPermissionStatus({ granted: false, accuracy: 'none' });
        return false;
      }

      // iOS
      log('iOS permission assumed granted');
      setPermissionStatus({ granted: true, accuracy: 'fine' });
      return true;
    } catch (err) {
      logError('requestLocationPermission', err);
      setError('Gagal meminta izin lokasi');
      return false;
    }
  };

  /* ======================================================
     START TRACKING
  ====================================================== */
  const startTracking = async (): Promise<boolean> => {
    log('startTracking called');

    if (isInitialized) {
      log('Already initialized, skipping');
      return true;
    }

    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      Alert.alert(
        'Izin Lokasi Diperlukan',
        'Aktifkan izin lokasi agar aplikasi dapat berjalan'
      );
      return false;
    }

    setIsInitialized(true);

    const locationConfig = {
      enableHighAccuracy: true,
      timeout: 20000,
      maximumAge: 10000,
      distanceFilter: 25,
      interval: appConfig.locationUpdateInterval,
      fastestInterval: appConfig.locationUpdateInterval / 2,
      showLocationDialog: true,
    };

    log('Location config', locationConfig);

    /* ---------- GET INITIAL POSITION ---------- */
    try {
      log('Getting initial position');
      Geolocation.getCurrentPosition(
        pos => {
          const loc = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          log('Initial position success', loc);
          setLocation(loc);
          setError(null);
        },
        err => {
          logError('getCurrentPosition', err);
          setError(err.message);
        },
        locationConfig
      );
    } catch (err) {
      logError('Initial position wrapper', err);
    }

    /* ---------- WATCH POSITION ---------- */
    try {
      log('Starting watchPosition');
      watchId.current = Geolocation.watchPosition(
        pos => {
          const loc = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          log('Location updated', loc);
          setLocation(loc);
          setError(null);
        },
        err => {
          logError('watchPosition', err);
          setError(err.message);
        },
        locationConfig
      );

      setIsTracking(true);
      log('watchPosition started', watchId.current);
      return true;
    } catch (err) {
      logError('watchPosition init', err);
      setError('Gagal memulai tracking');
      return false;
    }
  };

  /* ======================================================
     STOP TRACKING
  ====================================================== */
  const stopTracking = () => {
    log('stopTracking called');

    try {
      if (watchId.current !== null) {
        Geolocation.clearWatch(watchId.current);
        Geolocation.stopObserving();
        log('watchPosition stopped', watchId.current);
        watchId.current = null;
      }
      setIsTracking(false);
    } catch (err) {
      logError('stopTracking', err);
    }
  };

  /* ======================================================
     GET CURRENT LOCATION (ONE TIME)
  ====================================================== */
  const getCurrentLocation = (): Promise<Location> =>
    new Promise((resolve, reject) => {
      log('getCurrentLocation called');

      Geolocation.getCurrentPosition(
        pos => {
          const loc = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          log('getCurrentLocation success', loc);
          resolve(loc);
        },
        err => {
          logError('getCurrentLocation', err);
          reject(err);
        },
        {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 10000,
        }
      );
    });

  /* ======================================================
     DISTANCE (HAVERSINE)
  ====================================================== */
  const calculateDistance = (a: Location, b: Location): number => {
    log('calculateDistance', { from: a, to: b });

    const R = 6371000;
    const toRad = (x: number) => x * (Math.PI / 180);

    const dLat = toRad(b.latitude - a.latitude);
    const dLon = toRad(b.longitude - a.longitude);

    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a.latitude)) *
        Math.cos(toRad(b.latitude)) *
        Math.sin(dLon / 2) ** 2;

    const distance = R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    log('Distance result (meter)', distance);

    return distance;
  };

  /* ======================================================
     CLEANUP
  ====================================================== */
  useEffect(() => {
    return () => {
      log('Component unmount → cleanup');
      stopTracking();
    };
  }, []);

  /* ======================================================
     EXPORT
  ====================================================== */
  return {
    location,
    permissionStatus,
    isTracking,
    error,
    startTracking,
    stopTracking,
    getCurrentLocation,
    calculateDistance,
  };
};
