"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { FiAward, FiFilter, FiLayers, FiPlus } from "react-icons/fi";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { LazyNavigationMap } from "@/modules/navigation/presentation/components/LazyNavigationMap";
import { MapFocusRequest } from "@/modules/navigation/presentation/components/NavigationMap";
import { AppScreen } from "@/shared/components/AppScreen";
import { Badge } from "@/shared/components/Badge";
import { Button, ButtonLink } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import { SelectField, SelectOption } from "@/shared/components/SelectField";
import { SheetGrip } from "@/shared/components/SheetGrip";
import {
  GeographicBounds,
  PhysicalObstacle,
  PhysicalObstacleType,
  physicalObstacleOptions,
} from "../../domain/models/CommunityModels";
import { ObstacleMarker } from "../components/ObstacleMarker";
import { useCommunity } from "../hooks/useCommunity";
import { getObstacleTypeLabel, obstacleStatusPresentation } from "../obstaclePresentation";

type CommunityStatusFilter = "active" | "all";
type CommunityTypeFilter = PhysicalObstacleType | "all";

const statusFilterOptions: readonly SelectOption<CommunityStatusFilter>[] = [
  { value: "active", label: "Activos" },
  { value: "all", label: "Todos los estados" },
];

const typeFilterOptions: readonly SelectOption<CommunityTypeFilter>[] = [
  { value: "all", label: "Todos los tipos" },
  ...physicalObstacleOptions,
];

const activeStatuses: readonly PhysicalObstacle["status"][] = ["pending", "verified", "disputed"];
const collapsedListLength = 2;

interface NearbyObstacle {
  readonly obstacle: PhysicalObstacle;
  readonly distanceMeters: number;
}

export function CommunityMapScreen(): React.JSX.Element {
  const router = useRouter();
  const authentication = useAuthentication();
  const community = useCommunity();
  const { refresh, selectObstacle } = community;
  const [statusFilter, setStatusFilter] = useState<CommunityStatusFilter>("active");
  const [typeFilter, setTypeFilter] = useState<CommunityTypeFilter>("all");
  const [mapCenter, setMapCenter] = useState<GeoCoordinate | null>(null);
  const [isListExpanded, setIsListExpanded] = useState(false);
  const [focusRequest, setFocusRequest] = useState<MapFocusRequest | null>(() =>
    community.selectedObstacle === null
      ? null
      : { coordinate: community.selectedObstacle.snappedCoordinate, zoom: 17 },
  );
  const isAuthenticated = authentication.status === "authenticated";

  const visibleObstacles = useMemo(
    (): readonly PhysicalObstacle[] =>
      community.obstacles.filter((obstacle: PhysicalObstacle): boolean =>
        (statusFilter === "all" || activeStatuses.includes(obstacle.status)) &&
        (typeFilter === "all" || obstacle.type === typeFilter)),
    [community.obstacles, statusFilter, typeFilter],
  );

  const nearbyObstacles = useMemo(
    (): readonly NearbyObstacle[] =>
      visibleObstacles
        .map((obstacle: PhysicalObstacle): NearbyObstacle => ({
          obstacle,
          distanceMeters: mapCenter === null ? 0 : mapCenter.distanceTo(obstacle.snappedCoordinate),
        }))
        .sort((first, second): number => first.distanceMeters - second.distanceMeters),
    [mapCenter, visibleObstacles],
  );

  const handleBoundsChange = useCallback((bounds: GeographicBounds): void => {
    setMapCenter(new GeoCoordinate((bounds.north + bounds.south) / 2, (bounds.east + bounds.west) / 2));
    void refresh(bounds);
  }, [refresh]);

  function openObstacle(obstacle: PhysicalObstacle): void {
    selectObstacle(obstacle);
    router.push(`/comunidad/obstaculo/${encodeURIComponent(obstacle.id)}`);
  }

  const listedObstacles = isListExpanded
    ? nearbyObstacles
    : nearbyObstacles.slice(0, collapsedListLength);

  return (
    <AppScreen showTabs layout="bleed" contentClassName="community-map">
      <h1 className="sr-only">Comunidad: mapa de obstáculos</h1>
      <LazyNavigationMap
        label="Mapa de obstáculos de la comunidad"
        className="community-map__map"
        communityObstacles={visibleObstacles}
        selectedObstacleId={community.selectedObstacle?.id ?? null}
        focusRequest={focusRequest}
        showZoomControl={false}
        onObstacleSelect={openObstacle}
        onBoundsChange={handleBoundsChange}
      />

      <div className="community-map__top">
        <div className="community-map__search-row">
          {community.profile && (
            <ButtonLink
              href="/perfil/reputacion"
              variant="surface"
              leadingIcon={<FiAward />}
              className="community-map__reputation"
              aria-label={`Reputación comunitaria: ${Math.round(community.profile.score)} de 100`}
            >
              {Math.round(community.profile.score)}
            </ButtonLink>
          )}
        </div>
        <div className="community-map__filters" role="group" aria-label="Filtros de obstáculos">
          <SelectField<CommunityStatusFilter>
            id="community-status-filter"
            label="Estado de los obstáculos"
            hideLabel
            appearance="floating"
            leadingIcon={<FiLayers />}
            options={statusFilterOptions}
            value={statusFilter}
            onValueChange={setStatusFilter}
          />
          <SelectField<CommunityTypeFilter>
            id="community-type-filter"
            label="Tipo de obstáculo"
            hideLabel
            appearance="floating"
            leadingIcon={<FiFilter />}
            options={typeFilterOptions}
            value={typeFilter}
            onValueChange={setTypeFilter}
          />
        </div>
      </div>

      <div className="community-map__bottom">
        <div className="community-map__actions">
          <ButtonLink
            href={isAuthenticated ? "/comunidad/reportar" : "/login?volver=/comunidad/reportar"}
            size="large"
            leadingIcon={<FiPlus />}
          >
            Reportar obstáculo
          </ButtonLink>
        </div>

        <section className="map-sheet community-sheet" aria-labelledby="community-sheet-title">
          <SheetGrip />
          <div className="community-sheet__heading">
            <h2 id="community-sheet-title" aria-live="polite">
              {visibleObstacles.length === 1
                ? "1 obstáculo en esta zona"
                : `${visibleObstacles.length} obstáculos en esta zona`}
            </h2>
            {nearbyObstacles.length > collapsedListLength && (
              <Button
                variant="ghost"
                size="small"
                aria-expanded={isListExpanded}
                aria-controls="community-obstacle-list"
                onClick={(): void => setIsListExpanded(!isListExpanded)}
              >
                {isListExpanded ? "Ver menos" : "Ver lista"}
              </Button>
            )}
          </div>
          {community.errorMessage && (
            <Notice tone="danger" role="alert">{community.errorMessage}</Notice>
          )}
          {nearbyObstacles.length === 0 ? (
            <p className="screen-note">
              No hay obstáculos con estos filtros. Mueve el mapa o cambia los filtros.
            </p>
          ) : (
            <ul id="community-obstacle-list" className="obstacle-list">
              {listedObstacles.map(({ obstacle, distanceMeters }: NearbyObstacle): React.JSX.Element => {
                const status = obstacleStatusPresentation[obstacle.status];
                return (
                  <li key={obstacle.id}>
                    <Link
                      href={`/comunidad/obstaculo/${encodeURIComponent(obstacle.id)}`}
                      className="obstacle-row"
                      onClick={(): void => selectObstacle(obstacle)}
                    >
                      <ObstacleMarker obstacle={obstacle} />
                      <span className="obstacle-row__copy">
                        <strong>{getObstacleTypeLabel(obstacle.type)}</strong>
                        <small>A {formatMeters(distanceMeters)} del centro</small>
                      </span>
                      <Badge tone={status.tone} icon={status.icon}>{status.shortLabel}</Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </AppScreen>
  );
}

function formatMeters(distanceMeters: number): string {
  return distanceMeters < 1_000
    ? `${Math.round(distanceMeters / 10) * 10} m`
    : `${(distanceMeters / 1_000).toLocaleString("es-ES", { maximumFractionDigits: 1 })} km`;
}
