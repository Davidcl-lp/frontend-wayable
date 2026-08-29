"use client";

import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { PhysicalObstacle } from "../../domain/models/CommunityModels";
import { getObstacleTypeLabel } from "../obstaclePresentation";

export interface CommunityObstacleMapProps {
  readonly obstacles: readonly PhysicalObstacle[];
}

export function CommunityObstacleMap({ obstacles }: CommunityObstacleMapProps): React.JSX.Element {
  return (
    <MapContainer center={[28.1235, -15.4363]} zoom={14} style={{ height: 320, borderRadius: 16 }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {obstacles.map((obstacle: PhysicalObstacle) => (
        <CircleMarker
          key={obstacle.id}
          center={[obstacle.snappedCoordinate.latitude, obstacle.snappedCoordinate.longitude]}
          radius={9}
          pathOptions={{ color: "#b45309", fillColor: "#f59e0b", fillOpacity: 0.9 }}
        >
          <Popup>
            <b>{getObstacleTypeLabel(obstacle.type)}</b>
            <br />
            {obstacle.description}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
