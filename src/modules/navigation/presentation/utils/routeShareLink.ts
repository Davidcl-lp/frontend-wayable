import {
  AccessibilityProfileType,
  normalizeAccessibilityProfiles,
} from "../../domain/models/AccessibilityProfile";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";

export interface SharedRoute {
  readonly origin: MapLocation;
  readonly destination: MapLocation;
  readonly profiles: readonly AccessibilityProfileType[];
}

const parameterNames = {
  origin: "origen",
  originLabel: "origenNombre",
  destination: "destino",
  destinationLabel: "destinoNombre",
  profiles: "perfiles",
  legacyProfile: "perfil",
} as const;

export function createRouteShareUrl(baseUrl: string, route: SharedRoute): string {
  const parameters = new URLSearchParams({
    [parameterNames.origin]: formatCoordinate(route.origin.coordinate),
    [parameterNames.originLabel]: route.origin.label,
    [parameterNames.destination]: formatCoordinate(route.destination.coordinate),
    [parameterNames.destinationLabel]: route.destination.label,
    [parameterNames.profiles]: route.profiles.join(","),
  });

  return `${baseUrl}/planificar?${parameters.toString()}`;
}

export function parseSharedRoute(parameters: URLSearchParams): SharedRoute | null {
  const origin = parseLocation(
    "origin",
    parameters.get(parameterNames.origin),
    parameters.get(parameterNames.originLabel),
  );
  const destination = parseLocation(
    "destination",
    parameters.get(parameterNames.destination),
    parameters.get(parameterNames.destinationLabel),
  );
  const profiles = normalizeAccessibilityProfiles(
    (parameters.get(parameterNames.profiles) ?? parameters.get(parameterNames.legacyProfile) ?? "")
      .split(","),
  );

  return origin && destination && profiles.length > 0
    ? { origin, destination, profiles }
    : null;
}

function formatCoordinate(coordinate: GeoCoordinate): string {
  return `${coordinate.latitude.toFixed(6)},${coordinate.longitude.toFixed(6)}`;
}

function parseLocation(
  role: "origin" | "destination",
  coordinateText: string | null,
  label: string | null,
): MapLocation | null {
  const [latitudeText, longitudeText] = coordinateText?.split(",") ?? [];
  const latitude = Number(latitudeText);
  const longitude = Number(longitudeText);
  const trimmedLabel = label?.trim().slice(0, 120) ?? "";

  if (latitudeText === undefined || longitudeText === undefined || trimmedLabel === "") {
    return null;
  }

  try {
    const coordinate = new GeoCoordinate(latitude, longitude);
    return new MapLocation({
      id: `shared-${role}-${coordinateText}`,
      label: trimmedLabel,
      address: "Punto de una ruta compartida",
      coordinate,
      source: "map",
    });
  } catch {
    return null;
  }
}
