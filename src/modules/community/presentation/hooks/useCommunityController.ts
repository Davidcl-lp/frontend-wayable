"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CommunityDependencies } from "../../composition/createCommunityDependencies";
import {
  CommunityProfile,
  CreatePhysicalObstacleRequest,
  GeographicBounds,
  ObstacleLocationCandidate,
  ObstacleVoteValue,
  PhysicalObstacle,
} from "../../domain/models/CommunityModels";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";

export interface CommunityController {
  readonly obstacles: readonly PhysicalObstacle[];
  readonly selectedObstacle: PhysicalObstacle | null;
  readonly profile: CommunityProfile | null;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  refresh(bounds: GeographicBounds): Promise<void>;
  selectObstacle(obstacle: PhysicalObstacle | null): void;
  findObstacle(obstacleId: string): PhysicalObstacle | null;
  clearError(): void;
  findLocationCandidates(coordinate: GeoCoordinate): Promise<readonly ObstacleLocationCandidate[]>;
  createObstacle(request: CreatePhysicalObstacleRequest, image: File | null): Promise<PhysicalObstacle>;
  vote(obstacleId: string, value: ObstacleVoteValue): Promise<void>;
  removeVote(obstacleId: string): Promise<void>;
}

export function useCommunityController(
  dependencies: CommunityDependencies,
  accessToken: string | null,
): CommunityController {
  const [obstacles, setObstacles] = useState<readonly PhysicalObstacle[]>([]);
  const [selectedObstacle, setSelectedObstacle] = useState<PhysicalObstacle | null>(null);
  const [profile, setProfile] = useState<CommunityProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const latestBounds = useRef<GeographicBounds | null>(null);
  const requestSequence = useRef(0);

  const refresh = useCallback(async (bounds: GeographicBounds): Promise<void> => {
    latestBounds.current = bounds;
    const sequence = ++requestSequence.current;
    try {
      const result = await dependencies.communityService.list(bounds);
      if (sequence === requestSequence.current) setObstacles(result);
    } catch (error: unknown) {
      if (sequence === requestSequence.current) setErrorMessage(message(error));
    }
  }, [dependencies.communityService]);

  useEffect((): void => {
    if (accessToken === null) return;
    void dependencies.communityService.getMyProfile(accessToken)
      .then(setProfile)
      .catch((error: unknown): void => setErrorMessage(message(error)));
  }, [accessToken, dependencies.communityService]);

  const requireToken = useCallback((): string => {
    if (accessToken === null) throw new Error("Inicia sesión para contribuir a la comunidad.");
    return accessToken;
  }, [accessToken]);

  const findLocationCandidates = useCallback(
    (coordinate: GeoCoordinate): Promise<readonly ObstacleLocationCandidate[]> =>
      dependencies.communityService.findLocationCandidates(coordinate, requireToken()),
    [dependencies.communityService, requireToken],
  );

  const createObstacle = useCallback(async (
    request: CreatePhysicalObstacleRequest,
    image: File | null,
  ): Promise<PhysicalObstacle> => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const obstacle = await dependencies.communityService.create(request, image, requireToken());
      setObstacles((current): readonly PhysicalObstacle[] => [obstacle, ...current]);
      setSelectedObstacle(obstacle);
      if (accessToken !== null) setProfile(await dependencies.communityService.getMyProfile(accessToken));
      return obstacle;
    } catch (error: unknown) {
      setErrorMessage(message(error));
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, dependencies.communityService, requireToken]);

  const updateObstacle = useCallback((updated: PhysicalObstacle): void => {
    setObstacles((current): readonly PhysicalObstacle[] =>
      current.map((obstacle): PhysicalObstacle => obstacle.id === updated.id ? updated : obstacle),
    );
    setSelectedObstacle(updated);
  }, []);

  const vote = useCallback(async (obstacleId: string, value: ObstacleVoteValue): Promise<void> => {
    setIsLoading(true);
    try {
      updateObstacle(await dependencies.communityService.vote(obstacleId, value, requireToken()));
    } catch (error: unknown) {
      setErrorMessage(message(error));
    } finally { setIsLoading(false); }
  }, [dependencies.communityService, requireToken, updateObstacle]);

  const removeVote = useCallback(async (obstacleId: string): Promise<void> => {
    setIsLoading(true);
    try {
      updateObstacle(await dependencies.communityService.removeVote(obstacleId, requireToken()));
    } catch (error: unknown) {
      setErrorMessage(message(error));
    } finally { setIsLoading(false); }
  }, [dependencies.communityService, requireToken, updateObstacle]);

  const findObstacle = useCallback((obstacleId: string): PhysicalObstacle | null =>
    (selectedObstacle?.id === obstacleId ? selectedObstacle : null) ??
    obstacles.find((obstacle): boolean => obstacle.id === obstacleId) ??
    null,
  [obstacles, selectedObstacle]);

  const clearError = useCallback((): void => setErrorMessage(null), []);

  return {
    obstacles, selectedObstacle, isLoading, errorMessage,
    profile: accessToken === null ? null : profile,
    refresh,
    selectObstacle: setSelectedObstacle,
    findObstacle, clearError,
    findLocationCandidates, createObstacle, vote, removeVote,
  };
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : "Ha ocurrido un error comunitario inesperado.";
}
