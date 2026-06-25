"use client";

import { useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const redIcon = L.divIcon({
  className: "",
  html: `<svg width="30" height="42" viewBox="0 0 30 42" xmlns="http://www.w3.org/2000/svg"><path d="M15 0C6.7 0 0 6.7 0 15c0 11.2 15 27 15 27s15-15.8 15-27C30 6.7 23.3 0 15 0z" fill="#e02424" stroke="#7a1010" stroke-width="1.5"/><circle cx="15" cy="15" r="5.5" fill="#ffffff"/></svg>`,
  iconSize: [30, 42],
  iconAnchor: [15, 42],
});

interface Tag {
  key: string;
  value: string;
}

interface Node {
  id: number;
  lat: number;
  lon: number;
  tags: Tag[];
}

function ClickHandler(props: { onClick: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(e) {
      props.onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function Map() {
  const [points, setPoints] = useState<number[][]>([]);
  const [route, setRoute] = useState<number[][]>([]);
  const [routeDistance, setRouteDistance] = useState(0);
  const [loading, setLoading] = useState(false);

  async function handleClick(lat: number, lon: number) {
    if (loading) return;
    if (points.length >= 2) {
      setPoints([[lat, lon]]);
      setRoute([]);
      return;
    }
    const newPoints = [...points, [lat, lon]];
    setPoints(newPoints);
    if (newPoints.length === 2) {
      setLoading(true);
      try {
        const res = await fetch(
          "http://localhost:8000/route?originLatitude=" +
            newPoints[0][0] +
            "&originLongitude=" +
            newPoints[0][1] +
            "&destinationLatitude=" +
            newPoints[1][0] +
            "&destinationLongitude=" +
            newPoints[1][1],
        );
        const data = await res.json();
        if (data.error) {
          alert("No se encontró ruta");
        } else {
          setRoute(data.points);
          setRouteDistance(data.distance);
        }
      } catch (error) {
        console.log(error);
        alert("Error al pedir la ruta");
      }
      setLoading(false);
    }
  }

  return (
    <div style={{ position: "relative" }}>
      <MapContainer center={[28.1, -15.45]} zoom={13} preferCanvas={true} style={{ height: "100vh", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onClick={handleClick} />
        {points.map((p, i) => (
          <Marker key={i} position={[p[0], p[1]]} icon={redIcon} />
        ))}
        {route.length > 0 && (
          <Polyline positions={route.map((p) => [p[0], p[1]])} pathOptions={{ color: "#1d4ed8", weight: 5 }} />
        )}
      </MapContainer>
      <div
        style={{
          position: "absolute",
          top: 10,
          left: 60,
          zIndex: 1000,
          background: "white",
          padding: "6px 10px",
          borderRadius: 6,
          fontSize: 14,
          color: "black",
        }}
      >
        {loading
          ? "Calculando ruta..."
          : points.length < 2
            ? "Haz click en el mapa para poner el " + (points.length === 0 ? "origen" : "destino")
            : "Ruta de " + Math.round(routeDistance * 1000) + " m. Haz click para empezar otra vez"}
      </div>
    </div>
  );
}
