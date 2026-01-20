// Firebase Storage Service for video uploads
import storage from '@react-native-firebase/storage';
import firestore from '@react-native-firebase/firestore';
import { Match, MatchHistoryEntry, SpectatorReview } from '../types';

export class StorageService {
  private static instance: StorageService;

  private constructor() {}

  public static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  // ================= STORAGE =================

  async uploadVideo(
    videoUri: string,
    matchId: string,
    spectatorId: string,
    onProgress?: (progress: number) => void
  ): Promise<string> {
    try {
      const path = `videos/${matchId}/${spectatorId}.mp4`;
      const ref = storage().ref(path);
      const task = ref.putFile(videoUri);

      if (onProgress) {
        task.on('state_changed', snapshot => {
          const progress =
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          onProgress(Math.round(progress));
        });
      }

      await task;
      return await ref.getDownloadURL();
    } catch (error) {
      console.error('Error uploading video:', error);
      throw error;
    }
  }

  async uploadProfilePicture(
    imageUri: string,
    userId: string,
    onProgress?: (progress: number) => void
  ): Promise<string> {
    try {
      const path = `profile_pictures/${userId}.jpg`;
      const ref = storage().ref(path);
      const task = ref.putFile(imageUri);

      if (onProgress) {
        task.on('state_changed', snapshot => {
          const progress =
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          onProgress(Math.round(progress));
        });
      }

      await task;
      return await ref.getDownloadURL();
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      throw error;
    }
  }

  async deleteVideo(videoUrl: string): Promise<void> {
    try {
      await storage().refFromURL(videoUrl).delete();
    } catch (error) {
      console.error('Error deleting video:', error);
      throw error;
    }
  }

  // ================= MATCH =================

  async createMatchRecord(
    match: Omit<Match, 'matchId'>
  ): Promise<string> {
    try {
      const ref = await firestore().collection('matches').add({
        ...match,
        createdAt: firestore.FieldValue.serverTimestamp(),
        completedAt: firestore.FieldValue.serverTimestamp(),
      });

      await ref.update({ matchId: ref.id });
      return ref.id;
    } catch (error) {
      console.error('Error creating match record:', error);
      throw error;
    }
  }

  async addMatchToUserHistory(
    userId: string,
    entry: Omit<MatchHistoryEntry, 'matchDate'>
  ): Promise<void> {
    try {
      await firestore()
        .collection('match_history')
        .doc(userId)
        .collection('matches')
        .add({
          ...entry,
          matchDate: firestore.FieldValue.serverTimestamp(),
        });
    } catch (error) {
      console.error('Error adding match history:', error);
      throw error;
    }
  }

  async getUserMatchHistory(
    userId: string,
    limit = 20
  ): Promise<MatchHistoryEntry[]> {
    try {
      const snapshot = await firestore()
        .collection('match_history')
        .doc(userId)
        .collection('matches')
        .orderBy('matchDate', 'desc')
        .limit(limit)
        .get();

      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          matchDate: data.matchDate?.toDate(),
        } as MatchHistoryEntry;
      });
    } catch (error) {
      console.error('Error getting user match history:', error);
      throw error;
    }
  }

  async getMatchById(matchId: string): Promise<Match | null> {
    try {
      const doc = await firestore()
        .collection('matches')
        .doc(matchId)
        .get();

      if (!doc.exists) return null;

      const data = doc.data()!;
      return {
        ...data,
        createdAt: data.createdAt?.toDate(),
        completedAt: data.completedAt?.toDate(),
      } as Match;
    } catch (error) {
      console.error('Error getting match:', error);
      throw error;
    }
  }

  async getMatchesByUser(
    userId: string,
    limit = 20
  ): Promise<Match[]> {
    try {
      const [aSnap, bSnap] = await Promise.all([
        firestore()
          .collection('matches')
          .where('fighterA.userId', '==', userId)
          .get(),
        firestore()
          .collection('matches')
          .where('fighterB.userId', '==', userId)
          .get(),
      ]);

      const map = new Map<string, Match>();

      [...aSnap.docs, ...bSnap.docs].forEach(doc => {
        const data = doc.data();
        map.set(doc.id, {
          ...data,
          createdAt: data.createdAt?.toDate(),
          completedAt: data.completedAt?.toDate(),
        } as Match);
      });

      return Array.from(map.values())
        .sort(
          (a, b) =>
            (b.createdAt?.getTime() || 0) -
            (a.createdAt?.getTime() || 0)
        )
        .slice(0, limit);
    } catch (error) {
      console.error('Error getting matches by user:', error);
      throw error;
    }
  }

  // ================= REVIEWS =================

  async addSpectatorReview(
    spectatorId: string,
    review: Omit<SpectatorReview, 'reviewId' | 'createdAt'>
  ): Promise<void> {
    try {
      await firestore()
        .collection('spectator_reviews')
        .doc(spectatorId)
        .collection('reviews')
        .add({
          ...review,
          createdAt: firestore.FieldValue.serverTimestamp(),
        });
    } catch (error) {
      console.error('Error adding spectator review:', error);
      throw error;
    }
  }

  async getSpectatorReviews(
    spectatorId: string,
    limit = 20
  ): Promise<SpectatorReview[]> {
    try {
      const snapshot = await firestore()
        .collection('spectator_reviews')
        .doc(spectatorId)
        .collection('reviews')
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get();

      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          reviewId: doc.id,
          createdAt: data.createdAt?.toDate(),
        } as SpectatorReview;
      });
    } catch (error) {
      console.error('Error getting spectator reviews:', error);
      throw error;
    }
  }

  async updateSpectatorStats(
    spectatorId: string,
    rating: number
  ): Promise<void> {
    try {
      const ref = firestore().collection('users').doc(spectatorId);

      await firestore().runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists) throw new Error('Spectator not found');

        const data = snap.data()!;
        const total = data.totalReviews || 0;
        const avg = data.averageRating || 0;

        const newTotal = total + 1;
        const newAvg = (avg * total + rating) / newTotal;

        tx.update(ref, {
          totalReviews: newTotal,
          averageRating: Number(newAvg.toFixed(2)),
          spectatedMatches: (data.spectatedMatches || 0) + 1,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      });
    } catch (error) {
      console.error('Error updating spectator stats:', error);
      throw error;
    }
  }
}

export default StorageService.getInstance();
