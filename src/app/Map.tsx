"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { formatDistance, walkingMinutes } from "./formatRoute";
import "leaflet/dist/leaflet.css";

const originIcon = L.divIcon({
  className: "",
  html: `<div style="width:34px;height:34px;border-radius:50%;background:#2d8dcc;border:3px solid white;color:white;font-weight:bold;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.3)">A</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

const destinationIcon = L.divIcon({
  className: "",
  html: `<div style="width:34px;height:34px;border-radius:50%;background:#087f62;border:3px solid white;color:white;font-weight:bold;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.3)">B</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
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
  const [userName, setUserName] = useState("");

  const refreshed = useRef(false);

  useEffect(() => {
    if (refreshed.current) return;
    refreshed.current = true;
    fetch("http://localhost:8000/api/auth/refresh", { method: "POST", credentials: "include" })
      .then((res) => {
        if (!res.ok) {
          localStorage.removeItem("accessToken");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) {
          localStorage.setItem("accessToken", data.accessToken);
          setUserName(data.user.displayName);
        }
      })
      .catch((err) => console.log(err));
  }, []);

  async function logout() {
    try {
      await fetch("http://localhost:8000/api/auth/logout", { method: "POST", credentials: "include" });
    } catch (err) {
      console.log(err);
    }
    localStorage.removeItem("accessToken");
    setUserName("");
  }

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
      <MapContainer center={[28.1235, -15.4363]} zoom={15} zoomControl={false} preferCanvas={true} style={{ height: "100vh", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onClick={handleClick} />
        {points.map((p, i) => (
          <Marker key={i} position={[p[0], p[1]]} icon={i === 0 ? originIcon : destinationIcon} />
        ))}
        {route.length > 0 && (
          <>
            <Polyline positions={route.map((p) => [p[0], p[1]])} pathOptions={{ color: "#0f2a36", weight: 11, opacity: 0.55, lineCap: "round", lineJoin: "round" }} />
            <Polyline positions={route.map((p) => [p[0], p[1]])} pathOptions={{ color: "#1d5fd1", weight: 7, opacity: 0.95, lineCap: "round", lineJoin: "round" }} />
          </>
        )}
      </MapContainer>
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          right: 12,
          zIndex: 1000,
          background: "white",
          padding: "10px 16px",
          borderRadius: 16,
          boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ fontSize: 22, fontWeight: "bold", color: "#102a36" }}>
          way<span style={{ color: "#15803d" }}>able</span>
        </span>
        <span style={{ fontSize: 12, color: "#52666d", background: "#eceff0", padding: "2px 8px", borderRadius: 999 }}>
          Beta · Solo Canarias
        </span>
        <div style={{ marginLeft: "auto", fontSize: 14 }}>
          {userName ? (
            <span style={{ color: "#102a36" }}>
              Hola, <b>{userName}</b>{" "}
              <button onClick={logout} style={{ color: "#087f62", fontWeight: "bold", marginLeft: 8 }}>
                Salir
              </button>
            </span>
          ) : (
            <Link href="/login" style={{ color: "#087f62", fontWeight: "bold" }}>
              Entrar
            </Link>
          )}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 16,
          left: 12,
          right: 12,
          zIndex: 1000,
          background: "white",
          padding: "14px 18px",
          borderRadius: 16,
          boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
          color: "#102a36",
        }}
      >
        {loading ? (
          <p style={{ margin: 0 }}>Calculando ruta...</p>
        ) : points.length < 2 ? (
          <p style={{ margin: 0 }}>
            Toca el mapa para elegir el <b>{points.length === 0 ? "origen" : "destino"}</b>
          </p>
        ) : (
          <div>
            <p style={{ margin: 0, fontSize: 20, fontWeight: "bold" }}>
              {formatDistance(routeDistance)}
            </p>
            <p style={{ margin: 0, fontSize: 14, color: "#52666d" }}>
              Unos {walkingMinutes(routeDistance)} min andando. Toca el mapa para empezar otra vez
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
