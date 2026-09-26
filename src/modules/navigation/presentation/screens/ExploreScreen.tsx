"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FiFlag, FiLogIn, FiMapPin, FiUser } from "react-icons/fi";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { usePreferences } from "@/modules/preferences/presentation/hooks/usePreferences";
import { AppScreen } from "@/shared/components/AppScreen";
import { Brand } from "@/shared/components/Brand";
import { ButtonLink } from "@/shared/components/Button";
import { LinkCard } from "@/shared/components/LinkCard";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { createNavigationDependencies } from "../../composition/createNavigationDependencies";
import {
  accessibilityProfileOptions,
  AccessibilityProfileOption,
  AccessibilityProfileType,
  getAccessibilityProfileOption,
} from "../../domain/models/AccessibilityProfile";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";
import { AccessibilityWarningCode, RoutePath } from "../../domain/models/RoutePath";
import { accessibilityProfileIcons } from "../accessibilityProfileIcons";
import { LazyNavigationMap } from "../components/LazyNavigationMap";
import { LocationSearchField } from "../components/LocationSearchField";
import { routeWarningLabels } from "../routeWarningLabels";
import { formatDistance, formatDuration } from "../utils/formatRouteMetrics";

const dependencies = createNavigationDependencies();

export function ExploreScreen(): React.JSX.Element {
  const router = useRouter();
  const authentication = useAuthentication();
  const { isLoaded, hasSeenWelcomeThisVisit } = usePreferences();
  const [origin, setOrigin] = useState<GeoCoordinate | null>(null);
  const [destination, setDestination] = useState<GeoCoordinate | null>(null);
  const [originQuery, setOriginQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState("");
  const [originLocation, setOriginLocation] = useState<MapLocation | null>(null);
  const [destinationLocation, setDestinationLocation] = useState<MapLocation | null>(null);
  const [activeField, setActiveField] = useState<"origin" | "destination" | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [routePath, setRoutePath] = useState<RoutePath | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [chosenProfile, setChosenProfile] = useState<AccessibilityProfileType>("wheelchair");
  const accountProfile = authentication.user?.accessibilityProfile ?? null;
  const accessibilityProfile = accountProfile ?? chosenProfile;
  const isChoosingOrigin = origin === null || destination !== null;

  useEffect((): void => {
    if (isLoaded && authentication.status === "unauthenticated" && !hasSeenWelcomeThisVisit) {
      router.replace("/bienvenida");
    }
  }, [authentication.status, hasSeenWelcomeThisVisit, isLoaded, router]);

  async function handleMapClick(coordinate: GeoCoordinate): Promise<void> {
    if (isPlanning) return;
    setRouteError(null);
    if (isChoosingOrigin) {
      setOrigin(coordinate);
      setDestination(null);
      setRoutePath(null);
      return;
    }

    setDestination(coordinate);
    await planRoute(origin, coordinate);
  }

  async function chooseOrigin(location: MapLocation): Promise<void> {
    setOriginLocation(location);
    setOriginQuery(location.label);
    setOrigin(location.coordinate);
    setRoutePath(null);
    if (destination !== null) await planRoute(location.coordinate, destination);
  }

  async function useCurrentLocation(): Promise<void> {
    setIsLocating(true);
    setRouteError(null);
    try {
      const location = await dependencies.getCurrentLocationService.execute();
      await chooseOrigin(location);
    } catch {
      setRouteError("No pudimos obtener tu ubicación");
    } finally {
      setIsLocating(false);
    }
  }

  async function chooseDestination(location: MapLocation): Promise<void> {
    setDestinationLocation(location);
    setDestinationQuery(location.label);
    setDestination(location.coordinate);
    if (origin !== null) await planRoute(origin, location.coordinate);
  }

  async function planRoute(from: GeoCoordinate, to: GeoCoordinate): Promise<void> {
    setRouteError(null);
    setIsPlanning(true);
    try {
      const plannedRoute = await dependencies.planRouteService.execute({
        origin: from,
        destination: to,
        accessibilityProfile,
      });
      if (plannedRoute.isEmpty) {
        setRouteError("No se encontró ruta");
      } else {
        setRoutePath(plannedRoute);
      }
    } catch (error: unknown) {
      console.log(error);
      setRouteError("Error al pedir la ruta");
    } finally {
      setIsPlanning(false);
    }
  }

  return (
    <AppScreen
      showTabs
      className="explore-screen"
      header={
        <header className="app-brand-header app-brand-header--with-account">
          <Brand />
          {authentication.user !== null ? (
            <ButtonLink href="/perfil" variant="ghost" size="small" leadingIcon={<FiUser />}>
              Perfil
            </ButtonLink>
          ) : (
            <ButtonLink href="/login" variant="ghost" size="small" leadingIcon={<FiLogIn />}>
              Entrar
            </ButtonLink>
          )}
        </header>
      }
      contentClassName="explore"
    >
      <div className="explore__panel">
        <PageIntro
          eyebrow={authentication.user === null ? "Islas Canarias · Beta" : `Hola, ${authentication.user.displayName}`}
          title="¿A dónde vamos hoy?"
          description="Un camino que se adapte a ti."
        />

        <LocationSearchField
          fieldId="explore-origin"
          label="Origen"
          placeholder="Calle, lugar o dirección"
          query={originQuery}
          location={originLocation}
          isActive={activeField === "origin"}
          marker={<FiMapPin />}
          searchPlacesService={dependencies.searchPlacesService}
          allowCurrentLocation
          isLocating={isLocating}
          onUseCurrentLocation={useCurrentLocation}
          onActivate={(): void => setActiveField("origin")}
          onQueryChange={setOriginQuery}
          onLocationSelect={(location: MapLocation): void => {
            void chooseOrigin(location);
          }}
        />
        <LocationSearchField
          fieldId="explore-destination"
          label="Destino"
          placeholder="¿A dónde quieres ir?"
          query={destinationQuery}
          location={destinationLocation}
          isActive={activeField === "destination"}
          marker={<FiFlag />}
          searchPlacesService={dependencies.searchPlacesService}
          onActivate={(): void => setActiveField("destination")}
          onQueryChange={setDestinationQuery}
          onLocationSelect={(location: MapLocation): void => {
            void chooseDestination(location);
          }}
        />

        <div className="map-card map-card--explore">
          <LazyNavigationMap
            origin={origin}
            destination={destination}
            routeCoordinates={routePath?.toTuples() ?? []}
            onMapClick={(coordinate: GeoCoordinate): void => {
              void handleMapClick(coordinate);
            }}
          />
          <p className="map-card__caption" role="status">
            {isPlanning
              ? "Calculando ruta..."
              : `Toca el mapa para elegir el ${isChoosingOrigin ? "origen" : "destino"}`}
          </p>
        </div>

        {routeError && <Notice tone="danger" role="alert">{routeError}</Notice>}

        {routePath !== null && (
          <Notice
            tone={routePath.accessibility.warningCodes.length > 0 ? "warning" : "brand"}
            title={`${formatDistance(routePath.distanceMeters)} · ${formatDuration(routePath.estimatedDurationSeconds)}`}
            role="status"
          >
            <p>
              Ruta para {getAccessibilityProfileOption(routePath.accessibility.profile).label.toLowerCase()}. Datos de accesibilidad conocidos: {Math.round(routePath.accessibility.dataCoverage * 100)} %
            </p>
            {routePath.accessibility.warningCodes.length > 0 && (
              <ul>
                {routePath.accessibility.warningCodes.map((warning: AccessibilityWarningCode) => (
                  <li key={warning}>{routeWarningLabels[warning]}</li>
                ))}
              </ul>
            )}
          </Notice>
        )}

        {authentication.user !== null ? (
          <LinkCard
            href="/necesidades"
            tone={accountProfile === null ? "warning" : "surface"}
            icon={accessibilityProfileIcons[accessibilityProfile]}
            title={
              accountProfile === null
                ? "Elige tus necesidades"
                : `Tu perfil: ${getAccessibilityProfileOption(accountProfile).label.toLocaleLowerCase("es")}`
            }
            description={accountProfile === null ? "Así las rutas se adaptan a ti" : "Cambiar necesidades de accesibilidad"}
          />
        ) : (
          <label className="ui-field">
            <span className="ui-field__label">Ruta para</span>
            <select
              className="ui-field__input"
              value={chosenProfile}
              onChange={(event): void => setChosenProfile(event.target.value as AccessibilityProfileType)}
            >
              {accessibilityProfileOptions.map((option: AccessibilityProfileOption) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        )}
      </div>
    </AppScreen>
  );
}
