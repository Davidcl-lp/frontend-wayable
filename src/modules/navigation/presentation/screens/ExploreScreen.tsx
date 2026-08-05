"use client";

import { useState } from "react";
import { FiLogIn, FiLogOut } from "react-icons/fi";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { AppScreen } from "@/shared/components/AppScreen";
import { Brand } from "@/shared/components/Brand";
import { Button, ButtonLink } from "@/shared/components/Button";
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
import { AccessibilityWarningCode, RoutePath } from "../../domain/models/RoutePath";
import { accessibilityProfileIcons } from "../accessibilityProfileIcons";
import { LazyNavigationMap } from "../components/LazyNavigationMap";
import { routeWarningLabels } from "../routeWarningLabels";
import { formatDistance, formatDuration } from "../utils/formatRouteMetrics";

const dependencies = createNavigationDependencies();

export function ExploreScreen(): React.JSX.Element {
  const authentication = useAuthentication();
  const [origin, setOrigin] = useState<GeoCoordinate | null>(null);
  const [destination, setDestination] = useState<GeoCoordinate | null>(null);
  const [routePath, setRoutePath] = useState<RoutePath | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [chosenProfile, setChosenProfile] = useState<AccessibilityProfileType>("wheelchair");
  const accountProfile = authentication.user?.accessibilityProfile ?? null;
  const accessibilityProfile = accountProfile ?? chosenProfile;
  const isChoosingOrigin = origin === null || destination !== null;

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
    setIsPlanning(true);
    try {
      const plannedRoute = await dependencies.planRouteService.execute({
        origin,
        destination: coordinate,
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
      className="explore-screen"
      header={
        <header className="app-brand-header app-brand-header--with-account">
          <Brand />
          {authentication.user !== null ? (
            <Button
              variant="ghost"
              size="small"
              leadingIcon={<FiLogOut />}
              onClick={(): void => {
                void authentication.logout().catch((): void => undefined);
              }}
            >
              Salir
            </Button>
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
