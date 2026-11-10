"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { FiAward, FiCrosshair, FiFilter, FiLayers, FiPlus } from "react-icons/fi";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { MapLocation } from "@/modules/navigation/domain/models/MapLocation";
import { LazyNavigationMap } from "@/modules/navigation/presentation/components/LazyNavigationMap";
import { MapPlaceSearch } from "@/modules/navigation/presentation/components/MapPlaceSearch";
import { MapFocusRequest, MapPlacePin } from "@/modules/navigation/presentation/components/NavigationMap";
import { RatedPlace } from "@/modules/places/domain/models/PlaceReview";
import { PlaceMapPreview } from "@/modules/places/presentation/components/PlaceMapPreview";
import { useRatedPlaces } from "@/modules/places/presentation/hooks/useRatedPlaces";
import { useSelectedPlace } from "@/modules/places/presentation/hooks/useSelectedPlace";
import { AccessibilityRating } from "@/shared/components/AccessibilityRating";
import { useNavigationSession } from "@/modules/navigation/presentation/hooks/useNavigationSession";
import { AppScreen } from "@/shared/components/AppScreen";
import { Badge } from "@/shared/components/Badge";
import { Button, ButtonLink } from "@/shared/components/Button";
import { IconButton } from "@/shared/components/IconButton";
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
const collapsedPlaceListLength = 3;
const ratingFormatter = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

interface NearbyObstacle {
  readonly obstacle: PhysicalObstacle;
  readonly distanceMeters: number;
}

export function CommunityMapScreen(): React.JSX.Element {
  const router = useRouter();
  const authentication = useAuthentication();
  const community = useCommunity();
  const { dependencies } = useNavigationSession();
  const { refresh, selectObstacle } = community;
  const ratedPlaces = useRatedPlaces();
  const { refresh: refreshRatedPlaces } = ratedPlaces;
  const placeSelection = useSelectedPlace();
  const [isPlaceListExpanded, setIsPlaceListExpanded] = useState(false);
  const [statusFilter, setStatusFilter] = useState<CommunityStatusFilter>("active");
  const [typeFilter, setTypeFilter] = useState<CommunityTypeFilter>("all");
  const [mapCenter, setMapCenter] = useState<GeoCoordinate | null>(null);
  const [isListExpanded, setIsListExpanded] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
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
    refreshRatedPlaces(bounds);
  }, [refresh, refreshRatedPlaces]);

  const placePins = useMemo((): readonly MapPlacePin[] => {
    const pins: MapPlacePin[] = ratedPlaces.places.map((place: RatedPlace): MapPlacePin => ({
      placeId: place.placeId,
      name: place.name,
      coordinate: new GeoCoordinate(place.latitude, place.longitude),
      averageRating: place.summary.averageRating,
      reviewCount: place.summary.reviewCount,
    }));
    const selected = placeSelection.selected;
    if (selected !== null && !pins.some((pin: MapPlacePin): boolean => pin.placeId === selected.placeId)) {
      pins.push({
        placeId: selected.placeId,
        name: selected.name,
        coordinate: selected.coordinate,
        averageRating: selected.summary?.averageRating ?? null,
        reviewCount: selected.summary?.reviewCount ?? 0,
      });
    }
    return pins;
  }, [placeSelection.selected, ratedPlaces.places]);

  function selectPlacePin(pin: MapPlacePin): void {
    const rated = ratedPlaces.places.find((place: RatedPlace): boolean => place.placeId === pin.placeId);
    if (rated !== undefined) placeSelection.selectRated(rated);
  }

  function selectSearchResult(location: MapLocation): void {
    setFocusRequest({ coordinate: location.coordinate, zoom: 17 });
    if (location.placeId === undefined) {
      placeSelection.clear();
      return;
    }
    const rated = ratedPlaces.places.find((place: RatedPlace): boolean => place.placeId === location.placeId);
    if (rated !== undefined) {
      placeSelection.selectRated(rated);
    } else {
      placeSelection.selectSearched({
        placeId: location.placeId,
        name: location.label,
        coordinate: location.coordinate,
      });
    }
  }

  function openObstacle(obstacle: PhysicalObstacle): void {
    selectObstacle(obstacle);
    router.push(`/comunidad/obstaculo/${encodeURIComponent(obstacle.id)}`);
  }

  async function centerOnCurrentLocation(): Promise<void> {
    setIsLocating(true);
    setLocationError(null);
    try {
      const location = await dependencies.getCurrentLocationService.execute();
      setFocusRequest({ coordinate: location.coordinate, zoom: 17 });
    } catch (error: unknown) {
      setLocationError(error instanceof Error ? error.message : "No pudimos obtener tu ubicación.");
    } finally {
      setIsLocating(false);
    }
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
        placePins={placePins}
        selectedPlaceId={placeSelection.selected?.placeId ?? null}
        onPlaceSelect={selectPlacePin}
        onBoundsChange={handleBoundsChange}
      />

      <div className="community-map__top">
        <div className="community-map__search-row">
          <MapPlaceSearch
            id="community-place-search"
            label="Buscar en el mapa"
            searchPlacesService={dependencies.searchPlacesService}
            onLocationSelect={selectSearchResult}
          />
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
          <IconButton
            appearance="surface"
            className="community-map__locate"
            label="Centrar el mapa en mi ubicación"
            icon={<FiCrosshair />}
            isLoading={isLocating}
            onClick={(): void => {
              void centerOnCurrentLocation();
            }}
          />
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
          {placeSelection.selected !== null && (
            <PlaceMapPreview place={placeSelection.selected} onClose={placeSelection.clear} />
          )}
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
          {locationError && (
            <Notice tone="warning" title="Ubicación no disponible" role="status">
              {locationError}
            </Notice>
          )}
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
          {ratedPlaces.places.length > 0 && (
            <section className="community-places" aria-labelledby="community-places-title">
              <div className="community-sheet__heading">
                <h2 id="community-places-title">
                  {ratedPlaces.places.length === 1
                    ? "1 sitio valorado en esta zona"
                    : `${ratedPlaces.places.length} sitios valorados en esta zona`}
                </h2>
                {ratedPlaces.places.length > collapsedPlaceListLength && (
                  <Button
                    variant="ghost"
                    size="small"
                    aria-expanded={isPlaceListExpanded}
                    aria-controls="community-place-list"
                    onClick={(): void => setIsPlaceListExpanded(!isPlaceListExpanded)}
                  >
                    {isPlaceListExpanded ? "Ver menos" : "Ver todos"}
                  </Button>
                )}
              </div>
              <ul id="community-place-list" className="obstacle-list">
                {(isPlaceListExpanded ? ratedPlaces.places : ratedPlaces.places.slice(0, collapsedPlaceListLength))
                  .map((place: RatedPlace): React.JSX.Element => (
                    <li key={place.placeId}>
                      <Link href={`/lugar/${place.placeId}`} className="obstacle-row">
                        <span className="obstacle-row__copy">
                          <strong>{place.name}</strong>
                          <small>
                            {place.category ?? "Lugar"} ·{" "}
                            {place.summary.reviewCount === 1 ? "1 opinión" : `${place.summary.reviewCount} opiniones`}
                          </small>
                        </span>
                        <span className="community-places__rating">
                          <AccessibilityRating value={place.summary.averageRating ?? 0} size="small" />
                          <span aria-hidden="true">{ratingFormatter.format(place.summary.averageRating ?? 0)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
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
