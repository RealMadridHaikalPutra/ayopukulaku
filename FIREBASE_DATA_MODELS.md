# Ayo Pukul Aku - Firebase Data Models & Architecture

## Firebase Realtime Database Structure

### /active_users/{userId}
```json
{
  "userId": "string",
  "role": "fighter" | "spectator",
  "nickname": "string",
  "latitude": "number",
  "longitude": "number",
  "isOnline": "boolean",
  "lastSeen": "timestamp",
  "currentStatus": "online" | "offline" | "in-match",
  "inMatchId": "string | null"
}
```

### /active_duels/{duelId}
```json
{
  "duelId": "string",
  "fighterA": {
    "userId": "string",
    "nickname": "string",
    "latitude": "number",
    "longitude": "number"
  },
  "fighterB": {
    "userId": "string", 
    "nickname": "string",
    "latitude": "number",
    "longitude": "number"
  },
  "arena": {
    "latitude": "number",
    "longitude": "number"
  },
  "spectators": {
    "spectatorId": {
      "userId": "string",
      "nickname": "string",
      "joinedAt": "timestamp"
    }
  },
  "status": "PENDING" | "ACCEPTED" | "WAITING_FOR_SPECTATOR" | "ACTIVE" | "COMPLETED" | "CANCELLED",
  "createdAt": "timestamp",
  "acceptedAt": "timestamp | null",
  "startedAt": "timestamp | null",
  "completedAt": "timestamp | null"
}
```

### /presence/{userId}
```json
{
  "isOnline": "boolean",
  "lastSeen": "timestamp",
  ".sv": { "timestamp": true }
}
```

## Firestore Collections

### users/{userId}
```typescript
interface UserProfile {
  userId: string;
  email: string;
  fullName: string;
  nickname: string;
  role: 'fighter' | 'spectator';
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
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastKnownLocation?: {
    latitude: number;
    longitude: number;
    timestamp: Timestamp;
  };
}
```

### matches/{matchId}
```typescript
interface Match {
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
  arena: {
    latitude: number;
    longitude: number;
  };
  winner: 'fighterA' | 'fighterB' | 'draw';
  matchSummary: string;
  videoUrl: string;
  duration: number; // in seconds
  experiencePointsAwarded: {
    winner: number;
    loser: number;
  };
  createdAt: Timestamp;
  completedAt: Timestamp;
}
```

### match_history/{userId}/matches/{matchId}
```typescript
interface MatchHistoryEntry {
  matchId: string;
  opponentId: string;
  opponentNickname: string;
  role: 'fighter' | 'spectator';
  result?: 'win' | 'loss' | 'draw'; // only for fighters
  experiencePointsGained: number;
  arena: {
    latitude: number;
    longitude: number;
  };
  videoUrl: string;
  matchDate: Timestamp;
}
```

### spectator_reviews/{spectatorId}/reviews/{reviewId}
```typescript
interface SpectatorReview {
  reviewId: string;
  matchId: string;
  fighterAId: string;
  fighterBId: string;
  rating: number; // 1-5 stars
  comment: string;
  reviewerNickname: string;
  createdAt: Timestamp;
}
```

### duel_invitations/{invitationId}
```typescript
interface DuelInvitation {
  invitationId: string;
  fromFighterId: string;
  fromFighterNickname: string;
  toFighterId: string;
  toFighterNickname: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  senderLocation: {
    latitude: number;
    longitude: number;
  };
  message?: string;
  createdAt: Timestamp;
  respondedAt?: Timestamp;
  expiresAt: Timestamp;
}
```

## Firebase Storage Structure

```
/videos/{matchId}/{spectatorId}.mp4
/profile_pictures/{userId}.jpg
/thumbnails/{matchId}_thumb.jpg
```

## Security Rules Examples

### Realtime Database Rules
```javascript
{
  "rules": {
    "active_users": {
      "$userId": {
        ".read": true,
        ".write": "$userId === auth.uid"
      }
    },
    "active_duels": {
      ".read": true,
      "$duelId": {
        ".write": "auth != null"
      }
    },
    "presence": {
      "$userId": {
        ".read": true,
        ".write": "$userId === auth.uid"
      }
    }
  }
}
```

### Firestore Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null;
    }
    
    match /matches/{matchId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null;
    }
    
    match /match_history/{userId}/matches/{matchId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /spectator_reviews/{spectatorId}/reviews/{reviewId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null && request.auth.uid == spectatorId;
    }
  }
}
```