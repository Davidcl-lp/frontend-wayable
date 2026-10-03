"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiCircle, FiMapPin, FiRepeat } from "react-icons/fi";
import { TbRoute } from "react-icons/tb";
import { usePreferences } from "@/modules/preferences/presentation/hooks/usePreferences";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Button } from "@/shared/components/Button";
import { LinkCard } from "@/shared/components/LinkCard";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { describeAccessibilityProfiles } from "../../domain/models/AccessibilityProfile";
import { MapLocation } from "../../domain/models/MapLocation";
import { getAccessibilityNeedsIcon } from "../accessibilityProfileIcons";
import { LazyNavigationMap } from "../components/LazyNavigationMap";
import { LocationSearchField } from "../components/LocationSearchField";
import { useNavigationSession } from "../hooks/useNavigationSession";
import { parseSharedRoute } from "../utils/routeShareLink";

export function PlanRouteScreen(): React.JSX.Element {
  const router = useRouter();
  const searchParameters = useSearchParams();
  const { isLoaded: arePreferencesLoaded } = usePreferences();
  const { controller, dependencies } = useNavigationSession();
  const [isShowingNoRoute, setIsShowingNoRoute] = useState(false);
  const hasAppliedSharedRoute = useRef(false);
  const hasNeeds = controller.accessibilityProfiles.length > 0;
  const shouldFocusDestination = searchParameters.get("buscar") === "destino";
  const {
    selectLocation,
    setAccessibilityProfiles,
    setActiveField,
  } = controller;

  useEffect((): void => {
    if (shouldFocusDestination) setActiveField("destination");
  }, [setActiveField, shouldFocusDestination]);

  useEffect((): void => {
    if (!arePreferencesLoaded || hasAppliedSharedRoute.current) return;
    hasAppliedSharedRoute.current = true;
    const sharedRoute = parseSharedRoute(new URLSearchParams(searchParameters.toString()));
    if (sharedRoute === null) return;

    setAccessibilityProfiles(sharedRoute.profiles);
    selectLocation("origin", sharedRoute.origin);
    selectLocation("destination", sharedRoute.destination);
  }, [arePreferencesLoaded, searchParameters, selectLocation, setAccessibilityProfiles]);

  async function handlePlanRoute(): Promise<void> {
    const outcome = await controller.planRoute();
    if (outcome === "planned") router.push("/recorrido");
    if (outcome === "empty") setIsShowingNoRoute(true);
    if (outcome === "invalid") focusFirstMissingRequirement();
  }

  function focusFirstMissingRequirement(): void {
    const target =
      controller.origin === null
        ? document.getElementById("route-origin")
        : controller.destination === null
          ? document.getElementById("route-destination")
          : document.querySelector<HTMLElement>("#route-needs a");
    target?.focus();
  }

  if (isShowingNoRoute) {
    return (
      <AppScreen
        showTabs
        header={<AppHeader title="Planificar ruta" onLeadingAction={(): void => setIsShowingNoRoute(false)} />}
        contentClassName="screen-stack screen-stack--spacious"
      >
        <span className="screen-hero-icon" aria-hidden="true">
          <TbRoute />
        </span>
        <PageIntro
          title="No encontramos una ruta compatible."
          description="No hay un recorrido con información suficiente para las preferencias elegidas."
        />
        <Notice tone="brand" title="Tus preferencias se mantienen" icon={<FiCheckCircle />}>
          Puedes cambiar los puntos o revisar tus necesidades.
        </Notice>
        <Button size="large" fullWidth onClick={(): void => setIsShowingNoRoute(false)}>
          Cambiar origen o destino
        </Button>
        <Button
          size="large"
          fullWidth
          variant="secondary"
          onClick={(): void => router.push("/necesidades?volver=/planificar")}
        >
          Revisar preferencias
        </Button>
      </AppScreen>
    );
  }

  const isPlanning = controller.status.kind === "loading" && !controller.isLocating;

  return (
    <AppScreen
      showTabs
      header={<AppHeader title="Planificar ruta" backHref="/explorar" />}
      contentClassName="screen-stack"
      footer={
        <Button
          size="large"
          fullWidth
          isLoading={isPlanning}
          onClick={(): void => {
            void handlePlanRoute();
          }}
        >
          Buscar ruta
        </Button>
      }
    >
      <PageIntro title="Tu siguiente destino." />

      <div className="route-fields">
        <LocationSearchField
          fieldId="route-origin"
          label="Origen"
          placeholder="Elige un punto de partida"
          query={controller.originQuery}
          location={controller.origin}
          isActive={controller.activeField === "origin"}
          marker={<FiCircle />}
          searchPlacesService={dependencies.searchPlacesService}
          allowCurrentLocation
          isLocating={controller.isLocating}
          error={controller.validationErrors.origin}
          onActivate={(): void => controller.setActiveField("origin")}
          onQueryChange={(query: string): void => controller.updateLocationQuery("origin", query)}
          onLocationSelect={(location: MapLocation): void => controller.selectLocation("origin", location)}
          onUseCurrentLocation={controller.useCurrentLocation}
        />
        <LocationSearchField
          fieldId="route-destination"
          label="Destino"
          placeholder="Busca un destino"
          query={controller.destinationQuery}
          location={controller.destination}
          isActive={controller.activeField === "destination"}
          marker={<FiMapPin />}
          searchPlacesService={dependencies.searchPlacesService}
          autoFocus={shouldFocusDestination}
          error={controller.validationErrors.destination}
          onActivate={(): void => controller.setActiveField("destination")}
          onQueryChange={(query: string): void => controller.updateLocationQuery("destination", query)}
          onLocationSelect={(location: MapLocation): void => controller.selectLocation("destination", location)}
        />
        <Button
          variant="tonal"
          size="small"
          leadingIcon={<FiRepeat />}
          className="route-fields__swap"
          onClick={controller.swapLocations}
          disabled={controller.origin === null && controller.destination === null}
        >
          Intercambiar origen y destino
        </Button>
      </div>

      <div id="route-needs" className="route-needs">
        <LinkCard
          href="/necesidades?volver=/planificar"
          tone={hasNeeds ? "soft" : "warning"}
          icon={getAccessibilityNeedsIcon(controller.accessibilityProfiles)}
          title={hasNeeds ? describeAccessibilityProfiles(controller.accessibilityProfiles) : "Elige tus necesidades"}
          description={
            hasNeeds
              ? "Cambiar necesidades de accesibilidad"
              : "Necesitamos saber cómo te mueves para calcular la ruta"
          }
        />
        {controller.validationErrors.accessibilityProfiles && (
          <p className="ui-field__error">
            <FiAlertCircle aria-hidden="true" />
            {controller.validationErrors.accessibilityProfiles}
          </p>
        )}
      </div>

      <figure className="map-card map-card--planner">
        <LazyNavigationMap
          label="Mapa para elegir origen y destino"
          origin={controller.origin}
          destination={controller.destination}
          routePath={controller.routePath}
          showZoomControl={false}
          onCoordinateSelect={controller.selectMapCoordinate}
        />
        <figcaption className="map-card__caption">
          Pulsa en el mapa para elegir el {controller.activeField === "origin" ? "origen" : "destino"}
        </figcaption>
      </figure>

      <p className="screen-note">
        La propuesta usa los datos disponibles. Algunos tramos pueden no estar verificados.
      </p>

            <div className="navigation-status">
        {controller.status.kind === "error" && (
          <Notice tone="danger" role="alert">{controller.status.message}</Notice>
        )}
        <p className="screen-note" role="status">
          {controller.status.kind === "loading" || controller.status.kind === "success"
            ? controller.status.message
            : ""}
        </p>
      </div>
    </AppScreen>
  );
}
