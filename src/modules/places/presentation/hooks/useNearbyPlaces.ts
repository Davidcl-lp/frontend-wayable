"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createNavigationDependencies, NavigationDependencies } from "@/modules/navigation/composition/createNavigationDependencies";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { MapLocation } from "@/modules/navigation/domain/models/MapLocation";
import { NearbyPlacesRequestError } from "../../application/repositories/NearbyPlaceRepository";
import { createPlaceDependencies, PlaceDependencies } from "../../composition/createPlaceDependencies";
import { NearbyPlace, PlaceCategoryGroup } from "../../domain/models/NearbyPlace";

const fallbackCenter = new GeoCoordinate(28.1235, -15.4363);

export type NearbyCenter =
  | { readonly kind: "locating" }
  | { readonly kind: "device"; readonly coordinate: GeoCoordinate }
  | { readonly kind: "fallback"; readonly coordinate: GeoCoordinate; readonly reason: string };

export interface NearbyPlacesState {
  readonly center: NearbyCenter;
  readonly status: "loading" | "ready" | "error";
  readonly places: readonly NearbyPlace[];
  readonly errorMessage: string | null;
  locate(): void;
  retry(): void;
}

interface LoadedPlaces {
  readonly key: string;
  readonly places: readonly NearbyPlace[] | null;
  readonly errorMessage: string | null;
}

function describeFailure(error: unknown): string {
  if (error instanceof NearbyPlacesRequestError) {
    if (error.status === 0) return "No hay conexión. Revisa tu red e inténtalo de nuevo.";
    if (error.status === 429) return "Has hecho muchas búsquedas seguidas. Espera un minuto.";
  }
  return "No se pudieron cargar los sitios. Inténtalo dentro de un momento.";
}

export function useNearbyPlaces(group: PlaceCategoryGroup | null): NearbyPlacesState {
  const placeDependencies = useMemo((): PlaceDependencies => createPlaceDependencies(), []);
  const navigationDependencies = useMemo((): NavigationDependencies => createNavigationDependencies(), []);
  const [center, setCenter] = useState<NearbyCenter>({ kind: "locating" });
  const [loaded, setLoaded] = useState<LoadedPlaces | null>(null);
  const [attempt, setAttempt] = useState(0);

  const requestLocation = useCallback((): void => {
    navigationDependencies.getCurrentLocationService
      .execute()
      .then((location: MapLocation): void => setCenter({ kind: "device", coordinate: location.coordinate }))
      .catch((error: unknown): void => setCenter({
        kind: "fallback",
        coordinate: fallbackCenter,
        reason: error instanceof Error ? error.message : "No se pudo obtener tu ubicación.",
      }));
  }, [navigationDependencies]);

  useEffect((): void => {
    requestLocation();
  }, [requestLocation]);

  const locate = useCallback((): void => {
    setCenter({ kind: "locating" });
    requestLocation();
  }, [requestLocation]);

  const coordinate = center.kind === "locating" ? null : center.coordinate;
  const requestKey = coordinate === null
    ? null
    : `${coordinate.latitude.toFixed(4)},${coordinate.longitude.toFixed(4)}|${group ?? "all"}|${attempt}`;

  useEffect((): (() => void) | undefined => {
    if (coordinate === null || requestKey === null) return undefined;
    const controller = new AbortController();
    placeDependencies.listNearbyPlacesService
      .execute({ center: coordinate, group }, controller.signal)
      .then((places: NearbyPlace[]): void => setLoaded({ key: requestKey, places, errorMessage: null }))
      .catch((error: unknown): void => {
        if (!controller.signal.aborted) setLoaded({ key: requestKey, places: null, errorMessage: describeFailure(error) });
      });
    return (): void => controller.abort();
  }, [placeDependencies, requestKey]);

  const current = loaded !== null && loaded.key === requestKey ? loaded : null;
  const retry = useCallback((): void => setAttempt((value: number): number => value + 1), []);

  return {
    center,
    status: current === null ? "loading" : current.places === null ? "error" : "ready",
    places: current?.places ?? [],
    errorMessage: current?.errorMessage ?? null,
    locate,
    retry,
  };
}
