// TypeScript interfaces for Ayo Pukul Aku application

export type UserRole = 'fighter' | 'spectator';
export type UserStatus = 'online' | 'offline' | 'in-match';
export type DuelStatus = 'PENDING' | 'ACCEPTED' | 'WAITING_FOR_SPECTATOR' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type MatchResult = 'win' | 'loss' | 'draw';
export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired';

export interface Location {
  latitude: number;
  longitude: number;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface UserProfile {
  userId: string;
  email: string;
  fullName: string;
  nickname: string;
  role: UserRole;
  height: number; // in cm
  weight: number; // in kg
  profilePicture?: string;
  
  // Stats for Fighters
  experiencePoints: number;
  totalMatches: number;
  wins: number;
  losses: number;
  winRate: number;
  
  // Stats for Spectators
  totalReviews: number;
  averageRating: number;
  spectatedMatches: number;
  
  // Common
  createdAt: Date;
  updatedAt: Date;
  lastKnownLocation?: {
    latitude: number;
    longitude: number;
    timestamp: Date;
  };
}

export interface ActiveUser {
  userId: string;
  role: UserRole;
  nickname: string;
  latitude: number;
  longitude: number;
  isOnline: boolean;
  lastSeen: number;
  currentStatus: UserStatus;
  inMatchId?: string;
}

export interface ActiveDuel {
  duelId: string;
  fighterA: {
    userId: string;
    nickname: string;
    latitude: number;
    longitude: number;
  };
  fighterB: {
    userId: string;
    nickname: string;
    latitude: number;
    longitude: number;
  };
  arena: Location;
  spectators: Record<string, {
    userId: string;
    nickname: string;
    joinedAt: number;
  }>;
  status: DuelStatus;
  createdAt: number;
  acceptedAt?: number;
  startedAt?: number;
  completedAt?: number;
}

export interface Match {
  matchId: string;
  fighterA: {
    userId: string;
    nickname: string;
    statsBeforeMatch: {
      wins: number;
      losses: number;
      experiencePoints: number;
    };
  };
  fighterB: {
    userId: string;
    nickname: string;
    statsBeforeMatch: {
      wins: number;
      losses: number;
      experiencePoints: number;
    };
  };
  spectator: {
    userId: string;
    nickname: string;
    rating: number;
  };
  arena: Location;
  winner: 'fighterA' | 'fighterB' | 'draw';
  matchSummary: string;
  videoUrl: string;
  duration: number; // in seconds
  experiencePointsAwarded: {
    winner: number;
    loser: number;
  };
  createdAt: Date;
  completedAt: Date;
}

export interface MatchHistoryEntry {
  matchId: string;
  opponentId: string;
  opponentNickname: string;
  role: UserRole;
  result?: MatchResult; // only for fighters
  experiencePointsGained: number;
  arena: Location;
  videoUrl: string;
  matchDate: Date;
}

export interface SpectatorReview {
  reviewId: string;
  matchId: string;
  fighterAId: string;
  fighterBId: string;
  rating: number; // 1-5 stars
  comment: string;
  reviewerNickname: string;
  createdAt: Date;
}

export interface DuelInvitation {
  invitationId: string;
  fromFighterId: string;
  fromFighterNickname: string;
  toFighterId: string;
  toFighterNickname: string;
  status: InvitationStatus;
  senderLocation: Location;
  message?: string;
  createdAt: Date;
  respondedAt?: Date;
  expiresAt: Date;
}

export interface AppConfig {
  nearbyRadius: number; // in meters
  locationUpdateInterval: number; // in milliseconds
  maxDuelDuration: number; // in minutes
  experiencePointsBase: number;
  invitationExpiryTime: number; // in minutes
}

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Login: undefined;
  Register: undefined;
  Profile: { userId?: string };
  DuelDetails: { duelId: string };
  MatchHistory: undefined;
  VideoPlayer: { videoUrl: string; matchId: string };
  SpectatorReviews: { spectatorId: string };
};

export type MainTabParamList = {
  Map: undefined;
  Duels: undefined;
  Profile: undefined;
  History: undefined;
};

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// Firebase specific types
export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface LocationPermissionStatus {
  granted: boolean;
  accuracy: 'fine' | 'coarse' | 'none';
}