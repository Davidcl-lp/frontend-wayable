"use client";

import { useEffect, useMemo, useState } from "react";
import { createNavigationDependencies, NavigationDependencies } from "@/modules/navigation/composition/createNavigationDependencies";
import { MapLocation } from "@/modules/navigation/domain/models/MapLocation";

export interface WiderPlaceSearchState {
  readonly status: "idle" | "searching" | "ready" | "error";
  readonly results: readonly MapLocation[];
}

const minimumQueryLength = 3;
const typingPauseMilliseconds = 350;

interface LoadedSearch {
  readonly query: string;
  readonly results: readonly MapLocation[] | null;
}

export function useWiderPlaceSearch(text: string): WiderPlaceSearchState {
  const dependencies = useMemo((): NavigationDependencies => createNavigationDependencies(), []);
  const query = text.trim();
  const [loaded, setLoaded] = useState<LoadedSearch | null>(null);

  useEffect((): (() => void) | undefined => {
    if (query.length < minimumQueryLength) return undefined;
    const controller = new AbortController();
    const timer = window.setTimeout((): void => {
      dependencies.searchPlacesService
        .execute(query, controller.signal)
        .then((locations: MapLocation[]): void => setLoaded({
          query,
          results: withoutDuplicates(locations.filter((location: MapLocation): boolean => location.placeId !== undefined)),
        }))
        .catch((): void => {
          if (!controller.signal.aborted) setLoaded({ query, results: null });
        });
    }, typingPauseMilliseconds);
    return (): void => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [dependencies, query]);

  if (query.length < minimumQueryLength) return { status: "idle", results: [] };
  if (loaded === null || loaded.query !== query) return { status: "searching", results: [] };
  if (loaded.results === null) return { status: "error", results: [] };
  return { status: "ready", results: loaded.results };
}

const duplicateDistanceMeters = 150;

function withoutDuplicates(locations: readonly MapLocation[]): MapLocation[] {
  return locations.reduce((kept: MapLocation[], location: MapLocation): MapLocation[] =>
    kept.some((other: MapLocation): boolean =>
      other.label.toLowerCase() === location.label.toLowerCase() &&
      other.coordinate.distanceTo(location.coordinate) < duplicateDistanceMeters)
      ? kept
      : [...kept, location], []);
}
