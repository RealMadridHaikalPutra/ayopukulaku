// Hook for managing duel state and operations
import { useState, useEffect, useCallback } from 'react';
import DatabaseService from '../services/DatabaseService';
import StorageService from '../services/StorageService';
import {
  ActiveDuel,
  DuelStatus,
  Location,
  Match,
  MatchHistoryEntry,
} from '../types';
import { appConfig } from '../config/firebase';

export const useDuelManager = () => {
  const [activeDuels, setActiveDuels] = useState<ActiveDuel[]>([]);
  const [currentDuel, setCurrentDuel] = useState<ActiveDuel | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Listen to all active duels
  useEffect(() => {
    const unsubscribe = DatabaseService.listenToActiveDuels(
      (duels: ActiveDuel[]) => {
        setActiveDuels(duels);
      }
    );

    return unsubscribe;
  }, []);

  // Create a new duel
  const createDuel = async (
    fighterAId: string,
    fighterANickname: string,
    fighterALocation: Location,
    fighterBId: string,
    fighterBNickname: string,
    fighterBLocation: Location
  ): Promise<string | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const duelId = await DatabaseService.createDuel(
        fighterAId,
        fighterANickname,
        fighterALocation,
        fighterBId,
        fighterBNickname,
        fighterBLocation
      );

      return duelId;
    } catch (err: any) {
      console.error('Error creating duel:', err);
      setError('Gagal membuat duel. Silakan coba lagi.');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Accept a duel invitation
  const acceptDuel = async (duelId: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      await DatabaseService.acceptDuel(duelId);
      return true;
    } catch (err: any) {
      console.error('Error accepting duel:', err);
      setError('Gagal menerima duel. Silakan coba lagi.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Join a duel as spectator
  const joinAsSpectator = async (
    duelId: string,
    spectatorId: string,
    spectatorNickname: string
  ): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      await DatabaseService.joinDuelAsSpectator(
        duelId,
        spectatorId,
        spectatorNickname
      );
      return true;
    } catch (err: any) {
      console.error('Error joining duel as spectator:', err);
      setError('Gagal bergabung sebagai penonton. Silakan coba lagi.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Complete a duel
  const completeDuel = async (
    duelId: string,
    winnerId: string,
    videoUrl: string,
    matchSummary: string,
    spectatorId: string,
    spectatorNickname: string,
    spectatorRating: number,
    duration: number
  ): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const duel = activeDuels.find(d => d.duelId === duelId);
      if (!duel) {
        setError('Duel tidak ditemukan.');
        return false;
      }

      const winner =
        winnerId === duel.fighterA.userId
          ? 'fighterA'
          : winnerId === duel.fighterB.userId
          ? 'fighterB'
          : 'draw';

      const baseExp = appConfig.experiencePointsBase;
      const winnerExp = baseExp;
      const loserExp = Math.floor(baseExp * 0.3);
      const drawExp = Math.floor(baseExp * 0.6);

      const fighterAExp =
        winner === 'fighterA'
          ? winnerExp
          : winner === 'fighterB'
          ? loserExp
          : drawExp;

      const fighterBExp =
        winner === 'fighterB'
          ? winnerExp
          : winner === 'fighterA'
          ? loserExp
          : drawExp;

      const match: Omit<Match, 'matchId'> = {
        fighterA: {
          userId: duel.fighterA.userId,
          nickname: duel.fighterA.nickname,
          statsBeforeMatch: { wins: 0, losses: 0, experiencePoints: 0 },
        },
        fighterB: {
          userId: duel.fighterB.userId,
          nickname: duel.fighterB.nickname,
          statsBeforeMatch: { wins: 0, losses: 0, experiencePoints: 0 },
        },
        spectator: {
          userId: spectatorId,
          nickname: spectatorNickname,
          rating: spectatorRating,
        },
        arena: duel.arena,
        winner,
        matchSummary,
        videoUrl,
        duration,
        experiencePointsAwarded: {
          winner: winner === 'draw' ? drawExp : winnerExp,
          loser: winner === 'draw' ? drawExp : loserExp,
        },
        createdAt: new Date(),
        completedAt: new Date(),
      };

      const matchId = await StorageService.createMatchRecord(match);

      const fighterAHistory: Omit<MatchHistoryEntry, 'matchDate'> = {
        matchId,
        opponentId: duel.fighterB.userId,
        opponentNickname: duel.fighterB.nickname,
        role: 'fighter',
        result:
          winner === 'fighterA'
            ? 'win'
            : winner === 'fighterB'
            ? 'loss'
            : 'draw',
        experiencePointsGained: fighterAExp,
        arena: duel.arena,
        videoUrl,
      };

      const fighterBHistory: Omit<MatchHistoryEntry, 'matchDate'> = {
        matchId,
        opponentId: duel.fighterA.userId,
        opponentNickname: duel.fighterA.nickname,
        role: 'fighter',
        result:
          winner === 'fighterB'
            ? 'win'
            : winner === 'fighterA'
            ? 'loss'
            : 'draw',
        experiencePointsGained: fighterBExp,
        arena: duel.arena,
        videoUrl,
      };

      const spectatorHistory: Omit<MatchHistoryEntry, 'matchDate'> = {
        matchId,
        opponentId: '',
        opponentNickname: `${duel.fighterA.nickname} vs ${duel.fighterB.nickname}`,
        role: 'spectator',
        experiencePointsGained: 0,
        arena: duel.arena,
        videoUrl,
      };

      await Promise.all([
        StorageService.addMatchToUserHistory(
          duel.fighterA.userId,
          fighterAHistory
        ),
        StorageService.addMatchToUserHistory(
          duel.fighterB.userId,
          fighterBHistory
        ),
        StorageService.addMatchToUserHistory(
          spectatorId,
          spectatorHistory
        ),
      ]);

      await DatabaseService.completeDuel(duelId);

      await Promise.all([
        DatabaseService.clearUserMatchStatus(duel.fighterA.userId),
        DatabaseService.clearUserMatchStatus(duel.fighterB.userId),
      ]);

      return true;
    } catch (err: any) {
      console.error('Error completing duel:', err);
      setError('Gagal menyelesaikan duel. Silakan coba lagi.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Cancel duel
  const cancelDuel = async (duelId: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      await DatabaseService.cancelDuel(duelId);
      return true;
    } catch (err: any) {
      console.error('Error cancelling duel:', err);
      setError('Gagal membatalkan duel.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const watchDuel = useCallback(
    (duelId: string, callback: (duel: ActiveDuel | null) => void) =>
      DatabaseService.listenToDuel(duelId, callback),
    []
  );

  const getDuelsByStatus = useCallback(
    (status: DuelStatus) =>
      activeDuels.filter(duel => duel.status === status),
    [activeDuels]
  );

  const getDuelsWaitingForSpectator = useCallback(
    () => getDuelsByStatus('WAITING_FOR_SPECTATOR'),
    [getDuelsByStatus]
  );

  const getActiveDuels = useCallback(
    () => getDuelsByStatus('ACTIVE'),
    [getDuelsByStatus]
  );

  const getPendingDuelsForUser = useCallback(
    (userId: string) =>
      activeDuels.filter(
        duel =>
          duel.status === 'PENDING' &&
          (duel.fighterA.userId === userId ||
            duel.fighterB.userId === userId)
      ),
    [activeDuels]
  );

  const isUserInActiveDuel = useCallback(
    (userId: string) =>
      activeDuels.some(
        duel =>
          (duel.fighterA.userId === userId ||
            duel.fighterB.userId === userId) &&
          (duel.status === 'ACTIVE' ||
            duel.status === 'WAITING_FOR_SPECTATOR')
      ),
    [activeDuels]
  );

  const getDuelStats = useCallback(() => {
    return {
      pending: getDuelsByStatus('PENDING').length,
      waitingForSpectator:
        getDuelsByStatus('WAITING_FOR_SPECTATOR').length,
      active: getDuelsByStatus('ACTIVE').length,
      total: activeDuels.length,
    };
  }, [activeDuels, getDuelsByStatus]);

  const clearError = () => setError(null);

  return {
    activeDuels,
    currentDuel,
    isLoading,
    error,
    createDuel,
    acceptDuel,
    joinAsSpectator,
    completeDuel,
    cancelDuel,
    watchDuel,
    getDuelsByStatus,
    getDuelsWaitingForSpectator,
    getActiveDuels,
    getPendingDuelsForUser,
    isUserInActiveDuel,
    getDuelStats,
    clearError,
  };
};
