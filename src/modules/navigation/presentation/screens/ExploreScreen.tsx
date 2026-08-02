"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { createNavigationDependencies } from "../../composition/createNavigationDependencies";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { RoutePath } from "../../domain/models/RoutePath";
import { LazyNavigationMap } from "../components/LazyNavigationMap";
import { formatDistance, formatDuration } from "../utils/formatRouteMetrics";
import { routeWarningLabels } from "../routeWarningLabels";

const dependencies = createNavigationDependencies();

export function ExploreScreen(): React.JSX.Element {
  const authentication = useAuthentication();
  const [origin, setOrigin] = useState<GeoCoordinate | null>(null);
  const [destination, setDestination] = useState<GeoCoordinate | null>(null);
  const [routePath, setRoutePath] = useState<RoutePath | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);

  async function handleMapClick(coordinate: GeoCoordinate): Promise<void> {
    if (isPlanning) return;
    if (origin === null || destination !== null) {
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
        accessibilityProfile: authentication.user?.accessibilityProfile ?? "wheelchair",
      });
      if (plannedRoute.isEmpty) {
        alert("No se encontró ruta");
      } else {
        setRoutePath(plannedRoute);
      }
    } catch (error: unknown) {
      console.log(error);
      alert("Error al pedir la ruta");
    } finally {
      setIsPlanning(false);
    }
  }

  return (
    <div style={{ position: "relative" }}>
      <LazyNavigationMap
        origin={origin}
        destination={destination}
        routeCoordinates={routePath?.toTuples() ?? []}
        onMapClick={(coordinate: GeoCoordinate): void => {
          void handleMapClick(coordinate);
        }}
      />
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
          {authentication.user !== null ? (
            <span style={{ color: "#102a36" }}>
              Hola, <b>{authentication.user.displayName}</b>{" "}
              <Link href="/necesidades" style={{ color: "#087f62", fontWeight: "bold", marginLeft: 8 }}>
                Mis necesidades
              </Link>
              <button
                onClick={(): void => {
                  void authentication.logout().catch((): void => undefined);
                }}
                style={{ color: "#087f62", fontWeight: "bold", marginLeft: 8 }}
              >
                Salir
              </button>
              <button
                onClick={(): void => {
                  void authentication.logoutAll().catch((): void => undefined);
                }}
                style={{ color: "#52666d", marginLeft: 8 }}
              >
                Salir de todos los dispositivos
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
        {isPlanning ? (
          <p style={{ margin: 0 }}>Calculando ruta...</p>
        ) : routePath === null ? (
          <p style={{ margin: 0 }}>
            Toca el mapa para elegir el <b>{origin === null || destination !== null ? "origen" : "destino"}</b>
          </p>
        ) : (
          <div>
            <p style={{ margin: 0, fontSize: 20, fontWeight: "bold" }}>
              {formatDistance(routePath.distanceMeters)}
            </p>
            <p style={{ margin: 0, fontSize: 14, color: "#52666d" }}>
              Unos {formatDuration(routePath.estimatedDurationSeconds)}. Datos de accesibilidad: {Math.round(routePath.accessibility.dataCoverage * 100)} %
            </p>
            {routePath.accessibility.warningCodes.map((code) => (
              <p key={code} style={{ margin: 0, fontSize: 13, color: "#9a5b00" }}>⚠ {routeWarningLabels[code]}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
