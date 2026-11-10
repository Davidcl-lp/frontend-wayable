"use client";

import L, { LeafletMouseEvent } from "leaflet";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  useMap,
  useMapEvents,
  ZoomControl,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { renderToStaticMarkup } from "react-dom/server";
import { obstacleTypeIcons } from "@/modules/community/presentation/obstaclePresentation";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";
import { CoverageRun, RoutePath } from "../../domain/models/RoutePath";
import { CoordinateTuple } from "../../domain/models/GeoCoordinate";
import { MapAccessibility } from "@/shared/map/MapAccessibility";
import { VectorBaseLayer } from "@/shared/map/VectorBaseLayer";
import { GeographicBounds, PhysicalObstacle, PhysicalObstacleType } from "@/modules/community/domain/models/CommunityModels";
import { joinClassNames } from "@/shared/utils/joinClassNames";
import { WheelchairStar } from "@/shared/components/WheelchairStar";

const defaultMapCenter: [number, number] = [28.1235, -15.4363];
const originMarkerIcon = createMarkerIcon("A", "origin");
const destinationMarkerIcon = createMarkerIcon("B", "destination");
const navigationPositionIcon = createNavigationPositionIcon();

export interface MapFocusRequest {
  readonly coordinate: GeoCoordinate;
  readonly zoom: number;
}

export interface MapPlacePin {
  readonly placeId: string;
  readonly name: string;
  readonly coordinate: GeoCoordinate;
  readonly averageRating: number | null;
  readonly reviewCount: number;
}

const placeLabelMinimumZoom = 15;

export interface MapFitPadding {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export interface NavigationMapProps {
  readonly origin?: MapLocation | null;
  readonly destination?: MapLocation | null;
  readonly routePath?: RoutePath | null;
  readonly isNavigationActive?: boolean;
  readonly currentNavigationCoordinate?: GeoCoordinate | null;
  readonly headingDegrees?: number | null;
  readonly communityObstacles?: readonly PhysicalObstacle[];
  readonly selectedObstacleId?: string | null;
  readonly placePins?: readonly MapPlacePin[];
  readonly selectedPlaceId?: string | null;
  readonly focusRequest?: MapFocusRequest | null;
  readonly fitPadding?: MapFitPadding;
  readonly showZoomControl?: boolean;
  readonly label: string;
  readonly className?: string;
  onCoordinateSelect?(coordinate: GeoCoordinate): void;
  onObstacleSelect?(obstacle: PhysicalObstacle): void;
  onPlaceSelect?(pin: MapPlacePin): void;
  onBoundsChange?(bounds: GeographicBounds): void;
}

const defaultFitPadding: MapFitPadding = { top: 32, right: 32, bottom: 32, left: 32 };

export function NavigationMap({
  origin = null,
  destination = null,
  routePath = null,
  isNavigationActive = false,
  currentNavigationCoordinate = null,
  headingDegrees = null,
  communityObstacles = [],
  selectedObstacleId = null,
  placePins = [],
  selectedPlaceId = null,
  focusRequest = null,
  fitPadding = defaultFitPadding,
  showZoomControl = true,
  label,
  className,
  onCoordinateSelect,
  onObstacleSelect,
  onPlaceSelect,
  onBoundsChange,
}: NavigationMapProps): React.JSX.Element {
  const positionMarkerRef = useRef<L.Marker | null>(null);

  useEffect((): void => {
    const element = positionMarkerRef.current?.getElement();
    const shell = element?.querySelector<HTMLElement>(".wayable-navigation-position");
    const arrow = element?.querySelector<HTMLElement>(".wayable-navigation-position__arrow");
    if (shell === null || shell === undefined || arrow === null || arrow === undefined) return;
    const hasHeading = headingDegrees !== null && headingDegrees !== undefined;
    shell.classList.toggle("wayable-navigation-position--no-heading", !hasHeading);
    if (hasHeading) arrow.style.transform = `rotate(${headingDegrees}deg)`;
  }, [headingDegrees, currentNavigationCoordinate, isNavigationActive]);

  const routeCoordinates = routePath?.toTuples() ?? [];

  return (
    <MapContainer
      center={defaultMapCenter}
      zoom={14}
      zoomControl={false}
      className={joinClassNames("navigation-map", className)}
    >
      <MapAccessibility
        label={label}
        instructions={
          onCoordinateSelect && !isNavigationActive
            ? "También puedes elegir los puntos con los buscadores, sin usar el mapa."
            : undefined
        }
      />
      <VectorBaseLayer />
      {showZoomControl && <ZoomControl position="bottomright" />}
      {onBoundsChange && <MapBoundsListener onBoundsChange={onBoundsChange} />}
      {!isNavigationActive && onCoordinateSelect && (
        <MapClickListener onCoordinateSelect={onCoordinateSelect} />
      )}
      <MapViewportController
        origin={origin}
        destination={destination}
        routePath={routePath}
        isNavigationActive={isNavigationActive}
        currentNavigationCoordinate={currentNavigationCoordinate}
        fitPadding={fitPadding}
      />
      <MapFocusController focusRequest={focusRequest} />

      {origin && !isNavigationActive && (
        <Marker
          position={[origin.coordinate.latitude, origin.coordinate.longitude]}
          icon={originMarkerIcon}
          title={`Origen: ${origin.label}`}
          alt="Marcador de origen"
        />
      )}
      {destination && (
        <Marker
          position={[
            destination.coordinate.latitude,
            destination.coordinate.longitude,
          ]}
          icon={destinationMarkerIcon}
          title={`Destino: ${destination.label}`}
          alt="Marcador de destino"
        />
      )}
      {isNavigationActive && currentNavigationCoordinate && (
        <Marker
          ref={positionMarkerRef}
          position={[
            currentNavigationCoordinate.latitude,
            currentNavigationCoordinate.longitude,
          ]}
          icon={navigationPositionIcon}
          title="Tu posición actual"
          alt="Posición durante la navegación"
          interactive={false}
          keyboard={false}
          zIndexOffset={1000}
        />
      )}
      {routeCoordinates.length > 0 && <RouteLine routePath={routePath} coordinates={routeCoordinates} />}
      {!isNavigationActive && communityObstacles.map(
        (obstacle: PhysicalObstacle): React.JSX.Element => (
          <Marker
            key={obstacle.id}
            position={[
              obstacle.snappedCoordinate.latitude,
              obstacle.snappedCoordinate.longitude,
            ]}
            icon={createObstacleIcon(obstacle.type, obstacle.status, obstacle.id === selectedObstacleId)}
            title={obstacle.description}
            alt="Obstáculo comunitario"
            zIndexOffset={obstacle.id === selectedObstacleId ? 500 : 0}
            eventHandlers={{ click(): void { onObstacleSelect?.(obstacle); } }}
          />
        ),
      )}
      {!isNavigationActive && placePins.length > 0 && (
        <PlacePinsLayer pins={placePins} selectedPlaceId={selectedPlaceId} onPlaceSelect={onPlaceSelect} />
      )}
    </MapContainer>
  );
}

interface PlacePinsLayerProps {
  readonly pins: readonly MapPlacePin[];
  readonly selectedPlaceId: string | null;
  readonly onPlaceSelect: ((pin: MapPlacePin) => void) | undefined;
}

function PlacePinsLayer({ pins, selectedPlaceId, onPlaceSelect }: PlacePinsLayerProps): React.JSX.Element {
  const map = useMap();
  const [zoom, setZoom] = useState<number>(map.getZoom());
  useMapEvents({ zoomend(): void { setZoom(map.getZoom()); } });
  const showLabels = zoom >= placeLabelMinimumZoom;

  return (
    <>
      {pins.map((pin: MapPlacePin): React.JSX.Element => {
        const isSelected = pin.placeId === selectedPlaceId;
        return (
          <Marker
            key={`${pin.placeId}:${pin.reviewCount}:${pin.averageRating ?? "none"}`}
            position={[pin.coordinate.latitude, pin.coordinate.longitude]}
            icon={createPlacePinIcon(pin, showLabels || isSelected || pin.averageRating === null, isSelected)}
            title={describePlacePin(pin)}
            alt={describePlacePin(pin)}
            zIndexOffset={isSelected ? 600 : 100}
            eventHandlers={{ click(): void { onPlaceSelect?.(pin); } }}
          />
        );
      })}
    </>
  );
}

const ratingFormatter = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function describePlacePin(pin: MapPlacePin): string {
  return pin.averageRating === null
    ? `${pin.name}: sin opiniones`
    : `${pin.name}: accesibilidad ${ratingFormatter.format(pin.averageRating)} de 5, ${pin.reviewCount === 1 ? "1 opinión" : `${pin.reviewCount} opiniones`}`;
}

const filledStarMarkup = renderToStaticMarkup(<WheelchairStar filled />);
const emptyStarMarkup = renderToStaticMarkup(<WheelchairStar filled={false} />);

function createPlacePinIcon(pin: MapPlacePin, showLabel: boolean, isSelected: boolean): L.DivIcon {
  const selectedClass = isSelected ? " place-pin--selected" : "";
  if (!showLabel) {
    return L.divIcon({
      className: "place-pin-shell",
      html: `<span class="place-pin-dot${selectedClass}"></span>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });
  }
  const isRated = pin.averageRating !== null;
  const label = isRated ? ratingFormatter.format(pin.averageRating ?? 0) : "Sin valorar";
  return L.divIcon({
    className: "place-pin-shell",
    html: `<span class="place-pin ${isRated ? "place-pin--rated" : "place-pin--unrated"}${selectedClass}"><span class="place-pin__star">${isRated ? filledStarMarkup : emptyStarMarkup}</span><span>${label}</span></span>`,
    iconSize: [isRated ? 64 : 104, 32],
    iconAnchor: [isRated ? 32 : 52, 16],
  });
}

function MapBoundsListener({
  onBoundsChange,
}: {
  readonly onBoundsChange: (bounds: GeographicBounds) => void;
}): null {
  const map = useMap();
  const emitBounds = useCallback((): void => {
    const bounds = map.getBounds();
    onBoundsChange({
      south: bounds.getSouth(), west: bounds.getWest(),
      north: bounds.getNorth(), east: bounds.getEast(),
    });
  }, [map, onBoundsChange]);
  useMapEvents({ moveend: emitBounds });
  useEffect((): void => emitBounds(), [emitBounds]);
  return null;
}

function MapClickListener({
  onCoordinateSelect,
}: {
  readonly onCoordinateSelect: (coordinate: GeoCoordinate) => void;
}): null {
  useMapEvents({
    click(event: LeafletMouseEvent): void {
      onCoordinateSelect(
        new GeoCoordinate(event.latlng.lat, event.latlng.lng),
      );
    },
  });

  return null;
}

interface MapViewportControllerProps {
  readonly origin: MapLocation | null;
  readonly destination: MapLocation | null;
  readonly routePath: RoutePath | null;
  readonly isNavigationActive: boolean;
  readonly currentNavigationCoordinate: GeoCoordinate | null;
  readonly fitPadding: MapFitPadding;
}

function MapViewportController({
  origin,
  destination,
  routePath,
  isNavigationActive,
  currentNavigationCoordinate,
  fitPadding,
}: MapViewportControllerProps): null {
  const map = useMap();
  const { top, right, bottom, left } = fitPadding;

  useEffect((): void => {
    const animate = !prefersReducedMotion();

    if (isNavigationActive && currentNavigationCoordinate !== null) {
      map.flyTo(
        [currentNavigationCoordinate.latitude, currentNavigationCoordinate.longitude],
        18,
        { animate },
      );
      return;
    }

    if (routePath !== null && !routePath.isEmpty) {
      const bounds = L.latLngBounds(
        routePath.coordinates.map(
          (coordinate: GeoCoordinate): [number, number] => [
            coordinate.latitude,
            coordinate.longitude,
          ],
        ),
      );
      map.fitBounds(bounds, {
        paddingTopLeft: [left, top],
        paddingBottomRight: [right, bottom],
        animate,
      });
      return;
    }

    const locationToFocus = destination ?? origin;
    if (locationToFocus !== null) {
      map.flyTo(
        [locationToFocus.coordinate.latitude, locationToFocus.coordinate.longitude],
        16,
        { animate },
      );
    }
  }, [
    bottom,
    currentNavigationCoordinate,
    destination,
    isNavigationActive,
    left,
    map,
    origin,
    right,
    routePath,
    top,
  ]);

  return null;
}

function MapFocusController({
  focusRequest,
}: {
  readonly focusRequest: MapFocusRequest | null;
}): null {
  const map = useMap();

  useEffect((): void => {
    if (focusRequest === null) return;
    map.flyTo(
      [focusRequest.coordinate.latitude, focusRequest.coordinate.longitude],
      focusRequest.zoom,
      { animate: !prefersReducedMotion() },
    );
  }, [focusRequest, map]);

  return null;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function createMarkerIcon(
  label: string,
  variant: "origin" | "destination",
): L.DivIcon {
  return L.divIcon({
    className: "wayable-marker-shell",
    html: `<span class="wayable-marker wayable-marker--${variant}"><span>${label}</span></span>`,
    iconSize: [38, 46],
    iconAnchor: [19, 44],
  });
}

function createNavigationPositionIcon(): L.DivIcon {
  return L.divIcon({
    className: "wayable-navigation-position-shell",
    html:
      '<span class="wayable-navigation-position wayable-navigation-position--no-heading">' +
      '<span class="wayable-navigation-position__arrow"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' +
      '<path d="M12 2 L20 21 L12 16.5 L4 21 Z" fill="currentColor"/></svg></span></span>',
    iconSize: [46, 46],
    iconAnchor: [23, 23],
  });
}

const obstacleIconCache = new Map<string, L.DivIcon>();

function createObstacleIcon(
  type: PhysicalObstacleType,
  status: PhysicalObstacle["status"],
  isSelected: boolean,
): L.DivIcon {
  const cacheKey = `${type}:${status}:${isSelected}`;
  const cachedIcon = obstacleIconCache.get(cacheKey);

  if (cachedIcon !== undefined) {
    return cachedIcon;
  }

  const TypeIcon = obstacleTypeIcons[type];
  const selectedClass = isSelected ? " community-marker--selected" : "";
  const icon = L.divIcon({
    className: "community-marker-shell",
    html: `<span class="community-marker community-marker--${status}${selectedClass}">${renderToStaticMarkup(<TypeIcon aria-hidden="true" />)}</span>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
  obstacleIconCache.set(cacheKey, icon);
  return icon;
}

export const routeLineColors = { withData: "#1d5fd1", withoutData: "#f2b705", casing: "#0f2a36" } as const;

interface RouteLineProps {
  readonly routePath: RoutePath | null;
  readonly coordinates: readonly CoordinateTuple[];
}

function RouteLine({ routePath, coordinates }: RouteLineProps): React.JSX.Element {
  const runs = routePath?.coverageRuns() ?? [];
  const toPositions = (tuples: readonly CoordinateTuple[]): [number, number][] =>
    tuples.map(([latitude, longitude]): [number, number] => [latitude, longitude]);

  return (
    <>
      <Polyline
        positions={toPositions(coordinates)}
        pathOptions={{ color: routeLineColors.casing, weight: 11, opacity: 0.55, lineCap: "round", lineJoin: "round" }}
      />
      {runs.length === 0 ? (
        <Polyline
          positions={toPositions(coordinates)}
          pathOptions={{ color: routeLineColors.withData, weight: 7, opacity: 0.95, lineCap: "round", lineJoin: "round" }}
        />
      ) : (
        runs.map(
          (run: CoverageRun, index: number): React.JSX.Element => (
            <Polyline
              key={`${index}-${run.hasData ? "data" : "no-data"}`}
              positions={toPositions(run.coordinates)}
              pathOptions={{
                color: run.hasData ? routeLineColors.withData : routeLineColors.withoutData,
                weight: 7,
                opacity: 0.97,
                lineCap: run.hasData ? "round" : "butt",
                lineJoin: "round",
                ...(run.hasData ? {} : { dashArray: "12 9" }),
              }}
            />
          ),
        )
      )}
    </>
  );
}
