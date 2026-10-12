"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { PlaceReviewRequestError } from "../../application/repositories/PlaceReviewRepository";
import { createPlaceDependencies, PlaceDependencies } from "../../composition/createPlaceDependencies";
import {
  PlaceReview,
  PlaceReviewDraft,
  PlaceReviewsPage,
  PlaceReviewSummary,
} from "../../domain/models/PlaceReview";

export interface PlaceReviewsState {
  readonly status: "loading" | "ready" | "unavailable";
  readonly summary: PlaceReviewSummary;
  readonly reviews: readonly PlaceReview[];
  readonly ownReview: PlaceReview | null;
  readonly hasMore: boolean;
  readonly isLoadingMore: boolean;
  loadMore(): Promise<void>;
  saveOwn(draft: PlaceReviewDraft): Promise<void>;
  deleteOwn(): Promise<void>;
}

const emptySummary: PlaceReviewSummary = { reviewCount: 0, averageRating: null };

function describeFailure(error: unknown): string {
  if (error instanceof PlaceReviewRequestError) {
    if (error.status === 401) return "Tu sesión ha caducado. Vuelve a iniciar sesión.";
    if (error.status === 404) return "Este lugar ya no está en el mapa.";
    if (error.status === 429) return "Has hecho muchos cambios seguidos. Espera unos minutos.";
    if (error.status === 0) return "No hay conexión. Inténtalo de nuevo.";
  }
  return "No se pudo guardar tu opinión. Inténtalo de nuevo.";
}

export function usePlaceReviews(placeId: string): PlaceReviewsState {
  const dependencies = useMemo((): PlaceDependencies => createPlaceDependencies(), []);
  const { user, accessToken } = useAuthentication();
  const [loadedPlaceId, setLoadedPlaceId] = useState<string | null>(null);
  const [status, setStatus] = useState<PlaceReviewsState["status"]>("loading");
  const [summary, setSummary] = useState<PlaceReviewSummary>(emptySummary);
  const [allReviews, setAllReviews] = useState<readonly PlaceReview[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const applyFirstPage = useCallback((page: PlaceReviewsPage): void => {
    setSummary(page.summary);
    setAllReviews(page.reviews);
    setNextCursor(page.nextCursor);
    setStatus("ready");
    setLoadedPlaceId(placeId);
  }, [placeId]);

  const reload = useCallback(async (signal?: AbortSignal): Promise<void> => {
    applyFirstPage(await dependencies.listPlaceReviewsService.execute(placeId, null, signal));
  }, [applyFirstPage, dependencies, placeId]);

  useEffect((): (() => void) => {
    const controller = new AbortController();
    dependencies.listPlaceReviewsService
      .execute(placeId, null, controller.signal)
      .then(applyFirstPage)
      .catch((): void => {
        if (!controller.signal.aborted) {
          setStatus("unavailable");
          setLoadedPlaceId(placeId);
        }
      });
    return (): void => controller.abort();
  }, [applyFirstPage, dependencies, placeId]);

  const loadMore = useCallback(async (): Promise<void> => {
    if (nextCursor === null) return;
    setIsLoadingMore(true);
    try {
      const page = await dependencies.listPlaceReviewsService.execute(placeId, nextCursor);
      setAllReviews((current: readonly PlaceReview[]): readonly PlaceReview[] => [...current, ...page.reviews]);
      setNextCursor(page.nextCursor);
    } finally {
      setIsLoadingMore(false);
    }
  }, [dependencies, nextCursor, placeId]);

  const saveOwn = useCallback(async (draft: PlaceReviewDraft): Promise<void> => {
    if (accessToken === null) throw new Error("Inicia sesión para opinar.");
    try {
      await dependencies.saveOwnPlaceReviewService.execute(accessToken, placeId, draft);
      await reload();
    } catch (error: unknown) {
      throw new Error(describeFailure(error));
    }
  }, [accessToken, dependencies, placeId, reload]);

  const deleteOwn = useCallback(async (): Promise<void> => {
    if (accessToken === null) return;
    try {
      await dependencies.deleteOwnPlaceReviewService.execute(accessToken, placeId);
      await reload();
    } catch (error: unknown) {
      throw new Error(describeFailure(error));
    }
  }, [accessToken, dependencies, placeId, reload]);

  const isCurrentPlace = loadedPlaceId === placeId;
  const reviews = isCurrentPlace ? allReviews : [];
  const ownReview = user === null
    ? null
    : (reviews.find((review: PlaceReview): boolean => review.authorId === user.id) ?? null);

  return {
    status: isCurrentPlace ? status : "loading",
    summary: isCurrentPlace ? summary : emptySummary,
    reviews: reviews.filter((review: PlaceReview): boolean => review !== ownReview),
    ownReview,
    hasMore: isCurrentPlace && nextCursor !== null,
    isLoadingMore,
    loadMore,
    saveOwn,
    deleteOwn,
  };
}
