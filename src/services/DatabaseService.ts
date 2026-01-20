// Firebase Database Service for real-time data
import database from '@react-native-firebase/database';
import firestore from '@react-native-firebase/firestore';
import { ActiveUser, ActiveDuel, Location, UserRole } from '../types';

export class DatabaseService {
  private static instance: DatabaseService;

  private constructor() {}

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  // ================= USER PRESENCE =================

  async setUserOnline(
    userId: string,
    role: UserRole,
    nickname: string,
    location: Location
  ): Promise<void> {
    try {
      const activeUserData: ActiveUser = {
        userId,
        role,
        nickname,
        latitude: location.latitude,
        longitude: location.longitude,
        isOnline: true,
        lastSeen: Date.now(),
        currentStatus: 'online',
      };

      const activeRef = database().ref(`active_users/${userId}`);
      const presenceRef = database().ref(`presence/${userId}`);

      await activeRef.set(activeUserData);
      await presenceRef.set({
        isOnline: true,
        lastSeen: database.ServerValue.TIMESTAMP,
      });

      activeRef.onDisconnect().remove();
      presenceRef.onDisconnect().set({
        isOnline: false,
        lastSeen: database.ServerValue.TIMESTAMP,
      });
    } catch (error) {
      console.error('Error setting user online:', error);
      throw error;
    }
  }

  async setUserOffline(userId: string): Promise<void> {
    try {
      await database().ref(`active_users/${userId}`).remove();
      await database().ref(`presence/${userId}`).set({
        isOnline: false,
        lastSeen: database.ServerValue.TIMESTAMP,
      });
    } catch (error) {
      console.error('Error setting user offline:', error);
      throw error;
    }
  }

  // ================= LOCATION =================

  async updateUserLocation(userId: string, location: Location): Promise<void> {
    try {
      await database().ref(`active_users/${userId}`).update({
        latitude: location.latitude,
        longitude: location.longitude,
        lastSeen: Date.now(),
      });

      await firestore().collection('users').doc(userId).update({
        lastKnownLocation: {
          latitude: location.latitude,
          longitude: location.longitude,
          timestamp: firestore.FieldValue.serverTimestamp(),
        },
      });
    } catch (error) {
      console.error('Error updating user location:', error);
      throw error;
    }
  }

  // ================= NEARBY USERS =================

  listenToNearbyUsers(
    centerLocation: Location,
    radius: number,
    callback: (users: ActiveUser[]) => void
  ): () => void {
    const ref = database().ref('active_users');

    const handler = ref.on('value', snapshot => {
      const users: ActiveUser[] = [];
      const data = snapshot.val() as Record<string, ActiveUser> | null;

      if (data) {
        Object.values(data).forEach(user => {
          const distance = this.calculateDistance(
            centerLocation.latitude,
            centerLocation.longitude,
            user.latitude,
            user.longitude
          );

          if (distance <= radius) {
            users.push(user);
          }
        });
      }

      callback(users);
    });

    return () => ref.off('value', handler);
  }

  // ================= DUEL =================

  async createDuel(
    fighterAId: string,
    fighterANickname: string,
    fighterALocation: Location,
    fighterBId: string,
    fighterBNickname: string,
    fighterBLocation: Location
  ): Promise<string> {
    try {
      const duelRef = database().ref('active_duels').push();
      const duelId = duelRef.key as string;

      const arena: Location = {
        latitude:
          (fighterALocation.latitude + fighterBLocation.latitude) / 2,
        longitude:
          (fighterALocation.longitude + fighterBLocation.longitude) / 2,
      };

      const duelData: ActiveDuel = {
        duelId,
        fighterA: {
          userId: fighterAId,
          nickname: fighterANickname,
          latitude: fighterALocation.latitude,
          longitude: fighterALocation.longitude,
        },
        fighterB: {
          userId: fighterBId,
          nickname: fighterBNickname,
          latitude: fighterBLocation.latitude,
          longitude: fighterBLocation.longitude,
        },
        arena,
        spectators: {},
        status: 'PENDING',
        createdAt: Date.now(),
      };

      await duelRef.set(duelData);
      return duelId;
    } catch (error) {
      console.error('Error creating duel:', error);
      throw error;
    }
  }

  async acceptDuel(duelId: string): Promise<void> {
    try {
      const duelRef = database().ref(`active_duels/${duelId}`);

      await duelRef.update({
        status: 'ACCEPTED',
        acceptedAt: Date.now(),
      });

      setTimeout(() => {
        duelRef.update({ status: 'WAITING_FOR_SPECTATOR' });
      }, 1000);
    } catch (error) {
      console.error('Error accepting duel:', error);
      throw error;
    }
  }

  async joinDuelAsSpectator(
    duelId: string,
    spectatorId: string,
    spectatorNickname: string
  ): Promise<void> {
    try {
      await database().ref().update({
        [`active_duels/${duelId}/spectators/${spectatorId}`]: {
          userId: spectatorId,
          nickname: spectatorNickname,
          joinedAt: Date.now(),
        },
        [`active_duels/${duelId}/status`]: 'ACTIVE',
        [`active_duels/${duelId}/startedAt`]: Date.now(),
      });
    } catch (error) {
      console.error('Error joining duel as spectator:', error);
      throw error;
    }
  }

  async completeDuel(duelId: string): Promise<void> {
    await database().ref(`active_duels/${duelId}`).update({
      status: 'COMPLETED',
      completedAt: Date.now(),
    });
  }

  async cancelDuel(duelId: string): Promise<void> {
    await database().ref(`active_duels/${duelId}`).update({
      status: 'CANCELLED',
      completedAt: Date.now(),
    });
  }

  // ================= LISTENERS =================

  listenToActiveDuels(callback: (duels: ActiveDuel[]) => void): () => void {
    const ref = database().ref('active_duels');

    const handler = ref.on('value', snapshot => {
      const duels: ActiveDuel[] = [];
      const data = snapshot.val() as Record<string, ActiveDuel> | null;

      if (data) {
        Object.values(data).forEach(duel => {
          if (!['COMPLETED', 'CANCELLED'].includes(duel.status)) {
            duels.push(duel);
          }
        });
      }

      callback(duels);
    });

    return () => ref.off('value', handler);
  }

  listenToDuel(
    duelId: string,
    callback: (duel: ActiveDuel | null) => void
  ): () => void {
    const ref = database().ref(`active_duels/${duelId}`);

    const handler = ref.on('value', snapshot => {
      callback(snapshot.val());
    });

    return () => ref.off('value', handler);
  }

  // ================= UTILS =================

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371000;
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  private toRadians(deg: number): number {
    return deg * (Math.PI / 180);
  }

  // ================= MATCH STATUS =================

  async setUserInMatch(userId: string, matchId: string): Promise<void> {
    await database().ref(`active_users/${userId}`).update({
      currentStatus: 'in-match',
      inMatchId: matchId,
    });
  }

  async clearUserMatchStatus(userId: string): Promise<void> {
    await database().ref(`active_users/${userId}`).update({
      currentStatus: 'online',
      inMatchId: null,
    });
  }
}

export default DatabaseService.getInstance();
