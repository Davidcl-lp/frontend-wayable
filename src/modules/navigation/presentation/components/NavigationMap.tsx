"use client";

import L, { LeafletMouseEvent } from "leaflet";
import { useCallback, useEffect } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMap,
  useMapEvents,
  ZoomControl,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { renderToStaticMarkup } from "react-dom/server";
import { obstacleTypeIcons } from "@/modules/community/presentation/obstaclePresentation";
import { GeographicBounds, PhysicalObstacle, PhysicalObstacleType } from "@/modules/community/domain/models/CommunityModels";
import { joinClassNames } from "@/shared/utils/joinClassNames";
import { CoordinateTuple, GeoCoordinate } from "../../domain/models/GeoCoordinate";

const defaultMapCenter: [number, number] = [28.1235, -15.4363];
const originMarkerIcon = createMarkerIcon("A", "origin");
const destinationMarkerIcon = createMarkerIcon("B", "destination");

export const routeLineColors = { route: "#1d5fd1", casing: "#0f2a36" } as const;

export interface MapFocusRequest {
  readonly coordinate: GeoCoordinate;
  readonly zoom: number;
}

export interface NavigationMapProps {
  readonly origin?: GeoCoordinate | null;
  readonly destination?: GeoCoordinate | null;
  readonly routeCoordinates?: readonly CoordinateTuple[];
  readonly communityObstacles?: readonly PhysicalObstacle[];
  readonly selectedObstacleId?: string | null;
  readonly focusRequest?: MapFocusRequest | null;
  readonly showZoomControl?: boolean;
  readonly label?: string;
  readonly className?: string;
  readonly onMapClick?: (coordinate: GeoCoordinate) => void;
  onObstacleSelect?(obstacle: PhysicalObstacle): void;
  onBoundsChange?(bounds: GeographicBounds): void;
}

export function NavigationMap({
  origin = null,
  destination = null,
  routeCoordinates = [],
  communityObstacles = [],
  selectedObstacleId = null,
  focusRequest = null,
  showZoomControl = true,
  label,
  className,
  onMapClick,
  onObstacleSelect,
  onBoundsChange,
}: NavigationMapProps): React.JSX.Element {
  return (
    <MapContainer
      center={defaultMapCenter}
      zoom={15}
      zoomControl={false}
      preferCanvas={true}
      className={joinClassNames("navigation-map", className)}
      aria-label={label}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {showZoomControl && <ZoomControl position="bottomright" />}
      {onBoundsChange && <MapBoundsListener onBoundsChange={onBoundsChange} />}
      {onMapClick && <MapClickHandler onMapClick={onMapClick} />}
      <MapFocusController focusRequest={focusRequest} />
      {origin !== null && <Marker position={origin.toTuple() as [number, number]} icon={originMarkerIcon} />}
      {destination !== null && (
        <Marker position={destination.toTuple() as [number, number]} icon={destinationMarkerIcon} />
      )}
      <RouteLine coordinates={routeCoordinates} />
      {communityObstacles.map(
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
    </MapContainer>
  );
}

interface MapClickHandlerProps {
  readonly onMapClick: (coordinate: GeoCoordinate) => void;
}

function MapClickHandler({ onMapClick }: MapClickHandlerProps): null {
  useMapEvents({
    click(event: LeafletMouseEvent): void {
      onMapClick(new GeoCoordinate(event.latlng.lat, event.latlng.lng));
    },
  });
  return null;
}

interface RouteLineProps {
  readonly coordinates: readonly CoordinateTuple[];
}

function RouteLine({ coordinates }: RouteLineProps): React.JSX.Element | null {
  if (coordinates.length === 0) {
    return null;
  }

  const positions = coordinates.map((coordinate: CoordinateTuple): [number, number] => [coordinate[0], coordinate[1]]);
  return (
    <>
      <Polyline
        positions={positions}
        pathOptions={{ color: routeLineColors.casing, weight: 11, opacity: 0.55, lineCap: "round", lineJoin: "round" }}
      />
      <Polyline
        positions={positions}
        pathOptions={{ color: routeLineColors.route, weight: 7, opacity: 0.95, lineCap: "round", lineJoin: "round" }}
      />
    </>
  );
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
