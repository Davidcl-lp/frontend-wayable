"use client";

import { useEffect } from "react";
import { AssistantEntry } from "@/shared/components/AssistantEntry";
import { FiAlertTriangle, FiClock, FiMapPin, FiNavigation, FiX } from "react-icons/fi";
import { Button } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { IconTile } from "@/shared/components/IconTile";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";
import { RoutePath } from "../../domain/models/RoutePath";
import { GuidanceState } from "../../domain/services/NavigationGuide";
import { NavigationAnnouncement } from "../hooks/useNavigationController";
import { formatDistance, formatWalkingDuration } from "../utils/formatRouteMetrics";
import { describeGuidanceEvent, describeNextStep, vibrationFor } from "../utils/navigationGuidanceText";

export interface ActiveNavigationOverlayProps {
  readonly destination: MapLocation;
  readonly routePath: RoutePath;
  readonly currentCoordinate: GeoCoordinate | null;
  readonly locationMessage: string;
  readonly guidance: GuidanceState | null;
  readonly announcement: NavigationAnnouncement | null;
  readonly isRerouting: boolean;
  onStop(): void;
}

export function ActiveNavigationOverlay({
  destination,
  routePath,
  currentCoordinate,
  locationMessage,
  guidance,
  announcement,
  isRerouting,
  onStop,
}: ActiveNavigationOverlayProps): React.JSX.Element {
  const remainingDistance =
    guidance?.remainingMeters ??
    (currentCoordinate === null ? routePath.distanceMeters : routePath.distanceRemainingFrom(currentCoordinate));
  const isOffRoute = guidance?.isOffRoute === true;
  const instruction = isOffRoute
    ? isRerouting
      ? "Buscando una ruta nueva…"
      : "Te has salido de la ruta"
    : describeNextStep(guidance?.nextManeuver ?? null, guidance?.distanceToNextManeuverMeters ?? null);

  useEffect((): void => {
    if (announcement === null) return;
    const pattern = vibrationFor(announcement.event);
    if (pattern !== null && typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate([...pattern]);
    }
  }, [announcement]);

  return (
    <section className="active-navigation" aria-label="Navegación activa">
      <Card className={isOffRoute ? "active-navigation__instruction active-navigation__instruction--off-route" : "active-navigation__instruction"}>
        <IconTile
          icon={isOffRoute ? <FiAlertTriangle /> : <FiNavigation />}
          tone={isOffRoute ? "warning" : "brand-solid"}
          size="large"
        />
        <div className="active-navigation__copy">
          <span className="ui-page-intro__eyebrow">{isOffRoute ? "Fuera de la ruta" : "Siguiente indicación"}</span>
          <h1>{instruction}</h1>
          <p>
            <FiMapPin aria-hidden="true" />
            Hacia {destination.label}
          </p>
        </div>
      </Card>

      <Card className="active-navigation__controls">
                <div className="active-navigation__progress">
          <strong>{formatDistance(remainingDistance)}</strong>
          <span>
            <FiClock aria-hidden="true" />
            {formatWalkingDuration(remainingDistance)} aprox.
          </span>
          <small>{locationMessage}</small>
        </div>
        <div className="active-navigation__actions">
          <AssistantEntry variant="inline" />
          <Button variant="secondary" leadingIcon={<FiX />} onClick={onStop}>
            Finalizar
          </Button>
        </div>
      </Card>

            <p className="sr-only" role="status">
        {announcement === null ? "" : describeGuidanceEvent(announcement.event, destination.label)}
      </p>
    </section>
  );
}
