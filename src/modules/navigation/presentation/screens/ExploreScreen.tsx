"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FiCrosshair, FiNavigation } from "react-icons/fi";
import { TbRoute } from "react-icons/tb";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { usePreferences } from "@/modules/preferences/presentation/hooks/usePreferences";
import { AppScreen } from "@/shared/components/AppScreen";
import { Brand } from "@/shared/components/Brand";
import { ButtonLink } from "@/shared/components/Button";
import { IconButton } from "@/shared/components/IconButton";
import { LinkCard } from "@/shared/components/LinkCard";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { describeAccessibilityProfiles } from "../../domain/models/AccessibilityProfile";
import { MapLocation } from "../../domain/models/MapLocation";
import { MapPlaceSearch } from "../components/MapPlaceSearch";
import { getAccessibilityNeedsIcon } from "../accessibilityProfileIcons";
import { LazyNavigationMap } from "../components/LazyNavigationMap";
import { MapFocusRequest } from "../components/NavigationMap";
import { useNavigationSession } from "../hooks/useNavigationSession";

export function ExploreScreen(): React.JSX.Element {
  const router = useRouter();
  const authentication = useAuthentication();
  const { isLoaded, hasSeenWelcomeThisVisit } = usePreferences();
  const { controller, dependencies, preferredProfiles } = useNavigationSession();
  const [focusRequest, setFocusRequest] = useState<MapFocusRequest | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const hasPlannedRoute =
    controller.routePath !== null && controller.origin !== null && controller.destination !== null;

  useEffect((): void => {
    if (isLoaded && authentication.status === "unauthenticated" && !hasSeenWelcomeThisVisit) {
      router.replace("/bienvenida");
    }
  }, [authentication.status, hasSeenWelcomeThisVisit, isLoaded, router]);

  async function centerOnCurrentLocation(): Promise<void> {
    setIsLocating(true);
    setLocationError(null);
    try {
      const location = await dependencies.getCurrentLocationService.execute();
      setFocusRequest({ coordinate: location.coordinate, zoom: 16 });
    } catch (error: unknown) {
      setLocationError(
        error instanceof Error ? error.message : "No pudimos obtener tu ubicación.",
      );
    } finally {
      setIsLocating(false);
    }
  }

  return (
    <AppScreen
      showTabs
      className="explore-screen"
      header={
        <header className="app-brand-header">
          <Brand />
        </header>
      }
      contentClassName="explore"
    >
            <div className="explore__panel">
        <PageIntro
          eyebrow="Islas Canarias · Beta"
          title="¿A dónde vamos hoy?"
          description="Un camino que se adapte a ti."
        />

        <MapPlaceSearch
          id="explore-place-search"
          label="Busca un sitio o una dirección"
          className="explore__place-search"
          searchPlacesService={dependencies.searchPlacesService}
          onLocationSelect={(location: MapLocation): void => {
            if (location.placeId !== undefined) {
              router.push(`/lugar/${location.placeId}`);
              return;
            }
            setFocusRequest({ coordinate: location.coordinate, zoom: 17 });
          }}
        />

        <div className="map-card map-card--explore">
          <LazyNavigationMap
            label="Mapa de tu zona"
            origin={controller.origin}
            destination={controller.destination}
            routePath={controller.routePath}
            focusRequest={focusRequest}
            showZoomControl={false}
          />
          <IconButton
            className="map-card__locate"
            appearance="surface"
            label="Centrar el mapa en mi ubicación"
            icon={<FiCrosshair />}
            isLoading={isLocating}
            onClick={(): void => {
              void centerOnCurrentLocation();
            }}
          />
        </div>
        {locationError && (
          <Notice tone="warning" title="Ubicación no disponible" role="status">
            {locationError}
          </Notice>
        )}

        {hasPlannedRoute && (
          <LinkCard
            href="/recorrido"
            tone="soft"
            icon={<TbRoute />}
            title="Continuar con tu recorrido"
            description={`${controller.origin?.label ?? ""} → ${controller.destination?.label ?? ""}`}
          />
        )}

        <LinkCard
          href="/necesidades?volver=/explorar"
          tone={preferredProfiles.length === 0 ? "warning" : "surface"}
          icon={getAccessibilityNeedsIcon(preferredProfiles)}
          title={
            preferredProfiles.length === 0
              ? "Elige tus necesidades"
              : `Tu perfil: ${describeAccessibilityProfiles(preferredProfiles).toLocaleLowerCase("es")}`
          }
          description={
            preferredProfiles.length === 0
              ? "Así las rutas se adaptan a ti"
              : "Cambiar necesidades de accesibilidad"
          }
        />

        <ButtonLink href="/planificar" size="large" fullWidth leadingIcon={<FiNavigation />}>
          Planificar una ruta
        </ButtonLink>
      </div>
    </AppScreen>
  );
}
