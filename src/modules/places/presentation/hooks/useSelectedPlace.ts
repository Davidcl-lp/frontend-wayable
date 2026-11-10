"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { createPlaceDependencies, PlaceDependencies } from "../../composition/createPlaceDependencies";
import { PlaceReviewSummary, PlaceReviewsPage, RatedPlace } from "../../domain/models/PlaceReview";

export interface SelectedPlace {
  readonly placeId: string;
  readonly name: string;
  readonly category: string | null;
  readonly coordinate: GeoCoordinate;
  readonly summary: PlaceReviewSummary | null;
}

export interface SearchedPlace {
  readonly placeId: string;
  readonly name: string;
  readonly coordinate: GeoCoordinate;
}

export interface SelectedPlaceState {
  readonly selected: SelectedPlace | null;
  selectRated(place: RatedPlace): void;
  selectSearched(place: SearchedPlace): void;
  clear(): void;
}

export function useSelectedPlace(): SelectedPlaceState {
  const dependencies = useMemo((): PlaceDependencies => createPlaceDependencies(), []);
  const [selected, setSelected] = useState<SelectedPlace | null>(null);
  const activeRequest = useRef<AbortController | null>(null);

  const selectRated = useCallback((place: RatedPlace): void => {
    activeRequest.current?.abort();
    setSelected({
      placeId: place.placeId,
      name: place.name,
      category: place.category,
      coordinate: new GeoCoordinate(place.latitude, place.longitude),
      summary: place.summary,
    });
  }, []);

  const selectSearched = useCallback((place: SearchedPlace): void => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setSelected({ ...place, category: null, summary: null });
    dependencies.listPlaceReviewsService
      .execute(place.placeId, null, controller.signal)
      .then((page: PlaceReviewsPage): void => {
        if (controller.signal.aborted) return;
        setSelected((current: SelectedPlace | null): SelectedPlace | null =>
          current?.placeId === place.placeId ? { ...current, summary: page.summary } : current);
      })
      .catch((): void => undefined);
  }, [dependencies]);

  const clear = useCallback((): void => {
    activeRequest.current?.abort();
    setSelected(null);
  }, []);

  return { selected, selectRated, selectSearched, clear };
}
