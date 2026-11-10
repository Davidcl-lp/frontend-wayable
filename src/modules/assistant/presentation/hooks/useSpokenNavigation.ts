"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useNavigationSession } from "@/modules/navigation/presentation/hooks/useNavigationSession";
import { describeDestinationDirection } from "@/modules/navigation/presentation/utils/arrivalDirection";
import { describeGuidanceEvent } from "@/modules/navigation/presentation/utils/navigationGuidanceText";

export interface SpokenNavigationOptions {
  readonly enabled: boolean;
  readonly isBusy: boolean;
  speak(text: string): void;
  preload(texts: readonly string[]): void;
}

export function useSpokenNavigation({ enabled, isBusy, speak, preload }: SpokenNavigationOptions): void {
  const { controller } = useNavigationSession();
  const { navigationMode, destination, announcement, guidance, currentNavigationCoordinate, routePath } = controller;
  const lastSpokenId = useRef<number | null>(null);
  const hasSpokenArrival = useRef(false);
  const speakRef = useRef(speak);
  useLayoutEffect((): void => {
    speakRef.current = speak;
  }, [speak]);

  const preloadRef = useRef(preload);
  useLayoutEffect((): void => {
    preloadRef.current = preload;
  }, [preload]);

  useEffect((): void => {
    if (!enabled || navigationMode !== "active" || routePath === null || destination === null) return;
    preloadRef.current(
      routePath.maneuvers
        .filter((maneuver) => maneuver.type !== "depart")
        .slice(0, 15)
        .flatMap((maneuver) => [
          describeGuidanceEvent({ kind: "upcoming", maneuver, distanceMeters: 40 }, destination.label),
          describeGuidanceEvent({ kind: "now", maneuver }, destination.label),
        ]),
    );
  }, [destination, enabled, navigationMode, routePath]);

  useEffect((): void => {
    if (!enabled || isBusy || destination === null || announcement === null) return;
    if (announcement.id === lastSpokenId.current) return;
    lastSpokenId.current = announcement.id;
    speakRef.current(describeGuidanceEvent(announcement.event, destination.label));
  }, [announcement, destination, enabled, isBusy]);

  useEffect((): void => {
    if (navigationMode !== "arrived") {
      hasSpokenArrival.current = false;
      return;
    }
    if (!enabled || isBusy || destination === null || hasSpokenArrival.current) return;
    hasSpokenArrival.current = true;
    const side = describeDestinationDirection(
      currentNavigationCoordinate,
      destination.coordinate,
      guidance?.headingDegrees ?? null,
    );
    speakRef.current(`Has llegado a ${destination.label}.${side === null ? "" : ` ${side}`}`);
  }, [currentNavigationCoordinate, destination, enabled, guidance, isBusy, navigationMode]);
}
