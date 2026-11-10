"use client";

import { useEffect, useMemo, useState } from "react";
import { PlaceDetailsError } from "../../application/repositories/PlaceDetailsRepository";
import { createPlaceDependencies, PlaceDependencies } from "../../composition/createPlaceDependencies";
import { PlaceDetails } from "../../domain/models/PlaceDetails";

export type PlaceDetailsState =
  | { readonly status: "loading" }
  | { readonly status: "loaded"; readonly place: PlaceDetails }
  | { readonly status: "not-found" }
  | { readonly status: "unavailable" };

interface LoadedResult {
  readonly placeId: string;
  readonly state: PlaceDetailsState;
}

export function usePlaceDetails(placeId: string): PlaceDetailsState {
  const dependencies = useMemo((): PlaceDependencies => createPlaceDependencies(), []);
  const [result, setResult] = useState<LoadedResult | null>(null);

  useEffect((): (() => void) => {
    const controller = new AbortController();
    dependencies.getPlaceDetailsService
      .execute(placeId, controller.signal)
      .then((place: PlaceDetails): void => {
        setResult({ placeId, state: { status: "loaded", place } });
      })
      .catch((error: unknown): void => {
        if (controller.signal.aborted) return;
        const reason = error instanceof PlaceDetailsError ? error.reason : "unavailable";
        setResult({ placeId, state: { status: reason } });
      });
    return (): void => controller.abort();
  }, [dependencies, placeId]);

  return result !== null && result.placeId === placeId ? result.state : { status: "loading" };
}
