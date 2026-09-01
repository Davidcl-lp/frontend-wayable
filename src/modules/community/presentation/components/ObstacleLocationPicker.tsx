"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, useMap, useMapEvents, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { MapAccessibility } from "@/shared/map/MapAccessibility";

export interface ObstacleLocationPickerProps {
  readonly coordinate: GeoCoordinate;
  onCoordinateChange(coordinate: GeoCoordinate): void;
}

export function ObstacleLocationPicker({ coordinate, onCoordinateChange }: ObstacleLocationPickerProps): React.JSX.Element {
  return (
    <div className="obstacle-location-picker">
      <MapContainer
        center={[coordinate.latitude, coordinate.longitude]}
        zoom={19}
        zoomControl={false}
        className="obstacle-location-picker__map"
      >
        <MapAccessibility
          label="Mapa para señalar el obstáculo"
          instructions="El punto señalado es el centro del mapa. También puedes buscar la dirección."
        />
        
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomControl position="topright" zoomInTitle="Acercar" zoomOutTitle="Alejar" />
        <MapCoordinateController coordinate={coordinate} onCoordinateChange={onCoordinateChange} />
      </MapContainer>
      <span className="obstacle-location-picker__crosshair" aria-hidden="true" />
    </div>
  );
}

function MapCoordinateController({ coordinate, onCoordinateChange }: ObstacleLocationPickerProps): null {
  const map = useMap();
  useEffect((): void => {
    const center = map.getCenter();
    if (Math.abs(center.lat - coordinate.latitude) > 0.000001 || Math.abs(center.lng - coordinate.longitude) > 0.000001) {
      map.setView([coordinate.latitude, coordinate.longitude], map.getZoom(), { animate: false });
    }
  }, [coordinate, map]);
  useMapEvents({
    moveend(): void {
      const center = map.getCenter();
      onCoordinateChange(new GeoCoordinate(center.lat, center.lng));
    },
  });
  return null;
}
