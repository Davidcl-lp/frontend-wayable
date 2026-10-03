import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { MapLocation } from "@/modules/navigation/domain/models/MapLocation";
import { RouteManeuver } from "@/modules/navigation/domain/models/RouteManeuver";
import { RouteAccessibilitySummary, RoutePath } from "@/modules/navigation/domain/models/RoutePath";

export const baseLatitude = 28.1;
export const baseLongitude = -15.43;
export const degreesPerMeterOfLatitude = 1 / 111_195;

export function pointAt(metersNorth: number, metersEast: number = 0): GeoCoordinate {
  const degreesPerMeterOfLongitude = degreesPerMeterOfLatitude / Math.cos((baseLatitude * Math.PI) / 180);
  return new GeoCoordinate(
    baseLatitude + metersNorth * degreesPerMeterOfLatitude,
    baseLongitude + metersEast * degreesPerMeterOfLongitude,
  );
}

export const defaultAccessibility: RouteAccessibilitySummary = {
  profiles: ["wheelchair"],
  dataCoverage: 0.8,
  warningCodes: [],
  communityObstacleIds: [],
};

export function createManeuver(overrides: Partial<RouteManeuver> = {}): RouteManeuver {
  return {
    type: "turn",
    direction: "right",
    coordinate: pointAt(0),
    bearingDegrees: 90,
    distanceFromStartMeters: 0,
    distanceToNextMeters: 0,
    pathType: "sidewalk",
    streetName: null,
    crossing: null,
    stepCount: null,
    ...overrides,
  };
}

export function createStraightRoute(
  lengthMeters: number,
  options: { readonly stepMeters?: number; readonly maneuvers?: readonly RouteManeuver[]; readonly segmentCoverage?: readonly number[] } = {},
): RoutePath {
  const stepMeters = options.stepMeters ?? lengthMeters;
  const coordinates: GeoCoordinate[] = [];
  for (let distance = 0; distance < lengthMeters; distance += stepMeters) coordinates.push(pointAt(distance));
  coordinates.push(pointAt(lengthMeters));
  return new RoutePath({
    coordinates,
    distanceMeters: lengthMeters,
    estimatedDurationSeconds: Math.round(lengthMeters / 1.1),
    accessibility: defaultAccessibility,
    ...(options.maneuvers === undefined ? {} : { maneuvers: options.maneuvers }),
    ...(options.segmentCoverage === undefined ? {} : { segmentCoverage: options.segmentCoverage }),
  });
}

export function createLocation(label: string, coordinate: GeoCoordinate = pointAt(0)): MapLocation {
  return new MapLocation({
    id: `test-${label}`,
    label,
    address: `Calle de prueba, ${label}`,
    coordinate,
    source: "search",
  });
}
