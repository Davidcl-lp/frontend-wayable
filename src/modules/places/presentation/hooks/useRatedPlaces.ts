"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPlaceDependencies, PlaceDependencies } from "../../composition/createPlaceDependencies";
import { MapArea, RatedPlace } from "../../domain/models/PlaceReview";

export interface RatedPlacesState {
  readonly places: readonly RatedPlace[];
  refresh(area: MapArea): void;
}

export function useRatedPlaces(): RatedPlacesState {
  const dependencies = useMemo((): PlaceDependencies => createPlaceDependencies(), []);
  const [places, setPlaces] = useState<readonly RatedPlace[]>([]);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect((): (() => void) => (): void => activeRequest.current?.abort(), []);

  const refresh = useCallback((area: MapArea): void => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    dependencies.listRatedPlacesService
      .execute(area, controller.signal)
      .then((loaded: RatedPlace[]): void => {
        if (!controller.signal.aborted) setPlaces(loaded);
      })
      .catch((): void => undefined);
  }, [dependencies]);

  return { places, refresh };
}
