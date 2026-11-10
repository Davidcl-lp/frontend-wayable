"use client";

import { useRouter } from "next/navigation";
import { FiNavigation } from "react-icons/fi";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Button } from "@/shared/components/Button";
import { ActiveNavigationOverlay } from "../components/ActiveNavigationOverlay";
import { LazyNavigationMap } from "../components/LazyNavigationMap";
import { RouteCoverageLegend } from "../components/RouteCoverageLegend";
import { MissingRouteState } from "../components/MissingRouteState";
import { NavigationArrivalOverlay } from "../components/NavigationArrivalOverlay";
import { MapFitPadding } from "../components/NavigationMap";
import { useNavigationSession } from "../hooks/useNavigationSession";
import { describeDestinationDirection } from "../utils/arrivalDirection";
import { formatDistance, formatDuration } from "../utils/formatRouteMetrics";

const previewFitPadding: MapFitPadding = { top: 96, right: 32, bottom: 200, left: 32 };

export function RouteMapScreen(): React.JSX.Element {
  const router = useRouter();
  const { controller } = useNavigationSession();
  const { origin, destination, routePath } = controller;

  if (origin === null || destination === null || routePath === null) {
    return <MissingRouteState screenTitle="Mapa del recorrido" />;
  }

  const isNavigationActive = controller.navigationMode === "active";
  const hasArrived = controller.navigationMode === "arrived";

  function finishJourney(): void {
    controller.stopNavigation();
    router.push("/explorar");
  }

  return (
    <AppScreen layout="bleed" contentClassName="route-map">
      <LazyNavigationMap
        label="Mapa del recorrido"
        origin={origin}
        destination={destination}
        routePath={routePath}
        isNavigationActive={isNavigationActive || hasArrived}
        currentNavigationCoordinate={controller.currentNavigationCoordinate}
        headingDegrees={controller.headingDegrees}
        fitPadding={previewFitPadding}
      />

      {hasArrived ? (
        <NavigationArrivalOverlay
          destination={destination}
          routePath={routePath}
          destinationDirection={describeDestinationDirection(
            controller.currentNavigationCoordinate,
            destination.coordinate,
            controller.guidance?.headingDegrees ?? null,
          )}
          onFinish={finishJourney}
        />
      ) : isNavigationActive ? (
        <ActiveNavigationOverlay
          destination={destination}
          routePath={routePath}
          currentCoordinate={controller.currentNavigationCoordinate}
          locationMessage={controller.navigationLocationMessage}
          guidance={controller.guidance}
          announcement={controller.announcement}
          isRerouting={controller.isRerouting}
          onStop={controller.stopNavigation}
        />
      ) : (
        <>
          <AppHeader
            className="route-map__header"
            appearance="raised"
            title="Mapa del recorrido"
            subtitle={`${origin.label} → ${destination.label}`}
            backHref="/recorrido"
          />
          <section className="map-sheet route-map__sheet" aria-label="Resumen del recorrido">
            <p className="route-overview__metrics">
              <strong>{formatDistance(routePath.distanceMeters)}</strong>
              <span>{formatDuration(routePath.estimatedDurationSeconds)} aprox.</span>
            </p>
            <RouteCoverageLegend routePath={routePath} />
            <Button
              size="large"
              fullWidth
              leadingIcon={<FiNavigation />}
              onClick={(): void => {
                void controller.enableCompass();
                controller.startNavigation();
              }}
            >
              Iniciar navegación
            </Button>
          </section>
        </>
      )}
    </AppScreen>
  );
}
