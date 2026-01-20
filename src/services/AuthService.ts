// Firebase Authentication Service
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import database from '@react-native-firebase/database';
import firebase from '@react-native-firebase/app';

import { UserProfile, UserRole } from '../types';
console.log('AuthService initialized', auth);

class AuthService {
  private static instance: AuthService;

  private constructor() {}

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }


  // ================= REGISTER =================
  async registerUser(
    email: string,
    password: string,
    fullName: string,
    nickname: string,
    role: UserRole,
    height: number,
    weight: number
  ): Promise<UserProfile> {
    try {
      console.log('[AuthService][registerUser] Starting registration for:', email);
      console.log('[AuthService][registerUser] Starting registration for:', password);
      const credential = await auth().createUserWithEmailAndPassword(email, password);
      console.log('[AuthService][registerUser] User created with UID:', credential);
      const user = credential.user;

      const now = firestore.Timestamp.now();

      const userProfile: UserProfile = {
        userId: user.uid,
        email,
        fullName,
        nickname,
        role,
        height,
        weight,
        experiencePoints: 0,
        totalMatches: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        totalReviews: 0,
        averageRating: 0,
        spectatedMatches: 0,
        createdAt: now.toDate(),
        updatedAt: now.toDate(),
      };

      await firestore()
        .collection('users')
        .doc(user.uid)
        .set({
          ...userProfile,
          createdAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });

      return userProfile;
    } catch (error: any) {
      console.error('[AuthService][registerUser]', error);

      // Provide a clearer message when Firebase native configuration is missing
      const code = (error && (error.code || '')).toString();
      const message = (error && (error.message || '')).toString();

      // Extra diagnostics to help identify native misconfiguration
      try {
        console.log('[AuthService] firebase.app().options:', firebase.app().options);
      } catch (e) {
        console.warn('[AuthService] failed to read firebase app options', e);
      }

      console.error('[AuthService] native error code:', code);
      console.error('[AuthService] native error message:', message);
      console.error('[AuthService] full error object:', error);

      if (code.toLowerCase().includes('config') || message.toLowerCase().includes('config')) {
        throw new Error(
          `Firebase configuration not found. Make sure you added android/app/google-services.json (Android) and ios/GoogleService-Info.plist (iOS), and enabled Email/Password sign-in in the Firebase Console. Original: ${code} ${message}`
        );
      }

      // Re-throw original error when it's not a config issue so caller can inspect code
      throw error;
    }
  }

  // ================= LOGIN =================
  async loginUser(
    email: string,
    password: string
  ): Promise<FirebaseAuthTypes.User> {
    try {
      const credential = await auth().signInWithEmailAndPassword(email, password);
      return credential.user;
    } catch (error) {
      console.error('[AuthService][loginUser]', error);
      throw error;
    }
  }

  // ================= LOGOUT =================
  async logoutUser(): Promise<void> {
    try {
      const currentUser = auth().currentUser;

      if (currentUser) {
        await database().ref(`active_users/${currentUser.uid}`).remove();
        await database().ref(`presence/${currentUser.uid}`).set({
          isOnline: false,
          lastSeen: database.ServerValue.TIMESTAMP,
        });
      }

      await auth().signOut();
    } catch (error) {
      console.error('[AuthService][logoutUser]', error);
      throw error;
    }
  }

  // ================= CURRENT USER =================
  getCurrentUser(): FirebaseAuthTypes.User | null {
    return auth().currentUser;
  }

  // ================= GET PROFILE =================
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const snapshot = await firestore().collection('users').doc(userId).get();
      if (!snapshot.exists) return null;

      const data = snapshot.data();
      if (!data) return null;

      return {
        ...(data as UserProfile),
        createdAt: data.createdAt?.toDate?.(),
        updatedAt: data.updatedAt?.toDate?.(),
        lastKnownLocation: data.lastKnownLocation
          ? {
              ...data.lastKnownLocation,
              timestamp: data.lastKnownLocation.timestamp?.toDate?.(),
            }
          : undefined,
      };
    } catch (error) {
      console.error('[AuthService][getUserProfile]', error);
      throw error;
    }
  }

  // ================= UPDATE PROFILE =================
  async updateUserProfile(
    userId: string,
    updates: Partial<UserProfile>
  ): Promise<void> {
    try {
      await firestore()
        .collection('users')
        .doc(userId)
        .update({
          ...updates,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
    } catch (error) {
      console.error('[AuthService][updateUserProfile]', error);
      throw error;
    }
  }

  // ================= UPDATE STATS =================
  async updateUserStats(
    userId: string,
    isWin: boolean,
    experienceGained: number
  ): Promise<void> {
    try {
      const userRef = firestore().collection('users').doc(userId);

      await firestore().runTransaction(async transaction => {
        const snapshot = await transaction.get(userRef);
        if (!snapshot.exists) throw new Error('User not found');

        const data = snapshot.data() as UserProfile;

        const totalMatches = data.totalMatches + 1;
        const wins = isWin ? data.wins + 1 : data.wins;
        const losses = isWin ? data.losses : data.losses + 1;
        const winRate = (wins / totalMatches) * 100;

        transaction.update(userRef, {
          totalMatches,
          wins,
          losses,
          winRate,
          experiencePoints: data.experiencePoints + experienceGained,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      });
    } catch (error) {
      console.error('[AuthService][updateUserStats]', error);
      throw error;
    }
  }

  // ================= AUTH LISTENER =================
  onAuthStateChanged(
    callback: (user: FirebaseAuthTypes.User | null) => void
  ) {
    return auth().onAuthStateChanged(callback);
  }

  // ================= RESET PASSWORD =================
  async resetPassword(email: string): Promise<void> {
    try {
      await auth().sendPasswordResetEmail(email);
    } catch (error) {
      console.error('[AuthService][resetPassword]', error);
      throw error;
    }
  }
}

export default AuthService.getInstance();
