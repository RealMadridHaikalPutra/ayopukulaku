// Hook for managing nearby users with real-time updates
import { useState, useEffect, useCallback } from 'react';
import DatabaseService from '../services/DatabaseService';
import { ActiveUser, Location } from '../types';
import { appConfig } from '../config/firebase';

export const useNearbyUsers = (
  userLocation: Location | null,
  currentUserId?: string
) => {
  const [nearbyUsers, setNearbyUsers] = useState<ActiveUser[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filter and update nearby users
  const updateNearbyUsers = useCallback(
    (users: ActiveUser[]) => {
      try {
        const filteredUsers = users.filter(user => {
          // Exclude current user
          if (currentUserId && user.userId === currentUserId) {
            return false;
          }

          // Only include online users
          if (!user.isOnline) {
            return false;
          }

          // Seen within last 2 minutes
          const now = Date.now();
          const twoMinutes = 2 * 60 * 1000;
          const timeSinceLastSeen = now - user.lastSeen;

          return timeSinceLastSeen <= twoMinutes;
        });

        setNearbyUsers(filteredUsers);
        setError(null);
      } catch (err: any) {
        console.error('Error updating nearby users:', err);
        setError('Gagal memperbarui pengguna terdekat');
      } finally {
        setIsLoading(false);
      }
    },
    [currentUserId]
  );

  // Real-time listener
  useEffect(() => {
    if (!userLocation) {
      setNearbyUsers([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = DatabaseService.listenToNearbyUsers(
      userLocation,
      appConfig.nearbyRadius,
      updateNearbyUsers
    );

    return unsubscribe;
  }, [userLocation, updateNearbyUsers]);

  // Role filters
  const getNearbyFighters = useCallback(
    () => nearbyUsers.filter(user => user.role === 'fighter'),
    [nearbyUsers]
  );

  const getNearbySpectators = useCallback(
    () => nearbyUsers.filter(user => user.role === 'spectator'),
    [nearbyUsers]
  );

  const getAvailableFighters = useCallback(
    () =>
      nearbyUsers.filter(
        user =>
          user.role === 'fighter' &&
          user.currentStatus === 'online'
      ),
    [nearbyUsers]
  );

  // Distance utilities
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371000;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  const toRadians = (deg: number): number =>
    deg * (Math.PI / 180);

  const getUsersByDistance = useCallback(
    (centerLocation: Location): ActiveUser[] =>
      nearbyUsers
        .map(user => ({
          ...user,
          distance: calculateDistance(
            centerLocation.latitude,
            centerLocation.longitude,
            user.latitude,
            user.longitude
          ),
        }))
        .sort((a, b) => a.distance - b.distance),
    [nearbyUsers]
  );

  const formatDistance = (distance: number): string =>
    distance < 1000
      ? `${Math.round(distance)} m`
      : `${(distance / 1000).toFixed(1)} km`;

  // Lookup helpers
  const isUserNearby = useCallback(
    (userId: string) =>
      nearbyUsers.some(user => user.userId === userId),
    [nearbyUsers]
  );

  const getNearbyUserById = useCallback(
    (userId: string) =>
      nearbyUsers.find(user => user.userId === userId) || null,
    [nearbyUsers]
  );

  // Stats
  const getStats = useCallback(() => {
    const totalUsers = nearbyUsers.length;
    const fighters = getNearbyFighters().length;
    const spectators = getNearbySpectators().length;
    const availableFighters = getAvailableFighters().length;
    const usersInMatch = nearbyUsers.filter(
      user => user.currentStatus === 'in-match'
    ).length;

    return {
      totalUsers,
      fighters,
      spectators,
      availableFighters,
      usersInMatch,
    };
  }, [
    nearbyUsers,
    getNearbyFighters,
    getNearbySpectators,
    getAvailableFighters,
  ]);

  const clearError = () => setError(null);

  return {
    nearbyUsers,
    isLoading,
    error,
    getNearbyFighters,
    getNearbySpectators,
    getAvailableFighters,
    getUsersByDistance,
    formatDistance,
    isUserNearby,
    getNearbyUserById,
    getStats,
    clearError,
  };
};
