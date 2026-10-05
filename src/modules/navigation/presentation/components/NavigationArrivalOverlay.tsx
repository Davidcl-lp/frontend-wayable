"use client";

import { useEffect, useRef } from "react";
import { FiAlertTriangle, FiMap } from "react-icons/fi";
import { Button, ButtonLink } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { PioMascot } from "@/shared/components/PioMascot";
import { MapLocation } from "../../domain/models/MapLocation";
import { RoutePath } from "../../domain/models/RoutePath";
import { formatDistance, formatDuration } from "../utils/formatRouteMetrics";

export interface NavigationArrivalOverlayProps {
  readonly destination: MapLocation;
  readonly routePath: RoutePath;
  readonly destinationDirection: string | null;
  onFinish(): void;
}

const arrivalVibrationPattern: readonly number[] = [200, 100, 200];

export function NavigationArrivalOverlay({
  destination,
  routePath,
  destinationDirection,
  onFinish,
}: NavigationArrivalOverlayProps): React.JSX.Element {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect((): void => {
    headingRef.current?.focus();
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate([...arrivalVibrationPattern]);
    }
  }, []);

  return (
    <section className="active-navigation active-navigation--arrived" aria-labelledby="arrival-title">
      <Card className="navigation-arrival">
        <div className="navigation-arrival__pio">
          <PioMascot mood="arrived" />
        </div>
        <div className="navigation-arrival__copy">
          <span className="ui-page-intro__eyebrow">Destino alcanzado</span>
          <h1
            id="arrival-title"
            ref={headingRef}
            tabIndex={-1}
            aria-describedby={destinationDirection === null ? undefined : "arrival-direction"}
          >
            Has llegado a {destination.label}
          </h1>
          <p>
            Recorrido de {formatDistance(routePath.distanceMeters)} · unos{" "}
            {formatDuration(routePath.estimatedDurationSeconds)}
          </p>
          {destinationDirection !== null && <p id="arrival-direction" className="navigation-arrival__direction">{destinationDirection}</p>}
        </div>
        <div className="navigation-arrival__actions">
          <Button size="large" fullWidth leadingIcon={<FiMap />} onClick={onFinish}>
            Terminar
          </Button>
          <ButtonLink
            href="/comunidad/reportar"
            size="large"
            variant="secondary"
            fullWidth
            leadingIcon={<FiAlertTriangle />}
          >
            Avisar de una barrera del camino
          </ButtonLink>
        </div>
      </Card>
    </section>
  );
}
