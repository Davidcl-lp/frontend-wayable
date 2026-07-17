"use client";

import L, { LeafletMouseEvent } from "leaflet";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { CoordinateTuple, GeoCoordinate } from "../../domain/models/GeoCoordinate";

const defaultMapCenter: [number, number] = [28.1235, -15.4363];
const originMarkerIcon = createMarkerIcon("A", "#2d8dcc");
const destinationMarkerIcon = createMarkerIcon("B", "#087f62");

export const routeLineColors = { route: "#1d5fd1", casing: "#0f2a36" } as const;

export interface NavigationMapProps {
  readonly origin: GeoCoordinate | null;
  readonly destination: GeoCoordinate | null;
  readonly routeCoordinates: readonly CoordinateTuple[];
  readonly onMapClick: (coordinate: GeoCoordinate) => void;
}

export function NavigationMap({
  origin,
  destination,
  routeCoordinates,
  onMapClick,
}: NavigationMapProps): React.JSX.Element {
  return (
    <MapContainer
      center={defaultMapCenter}
      zoom={15}
      zoomControl={false}
      preferCanvas={true}
      style={{ height: "100vh", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickHandler onMapClick={onMapClick} />
      {origin !== null && <Marker position={origin.toTuple() as [number, number]} icon={originMarkerIcon} />}
      {destination !== null && (
        <Marker position={destination.toTuple() as [number, number]} icon={destinationMarkerIcon} />
      )}
      <RouteLine coordinates={routeCoordinates} />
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

function createMarkerIcon(label: string, color: string): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div style="width:34px;height:34px;border-radius:50%;background:${color};border:3px solid white;color:white;font-weight:bold;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.3)">${label}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}
