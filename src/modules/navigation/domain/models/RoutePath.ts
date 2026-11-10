import { AccessibilityProfileType } from "./AccessibilityProfile";
import { CoordinateTuple, GeoCoordinate } from "./GeoCoordinate";
import { RouteManeuver } from "./RouteManeuver";

export const accessibilityWarningCodes = [
  "unknown_surface",
  "unknown_smoothness",
  "unknown_incline",
  "unknown_width",
  "unknown_crossing_kerb",
  "rough_surface",
  "steep_incline",
  "narrow_path",
  "stairs",
  "unregulated_crossing",
  "unmarked_crossing",
  "missing_tactile_paving",
  "missing_accessible_signal",
  "unlit_segment",
  "uncertain_barrier",
  "complex_turn",
  "complex_environment",
  "community_obstacle_reported",
] as const;

export type AccessibilityWarningCode =
  (typeof accessibilityWarningCodes)[number];

export const ARRIVAL_RADIUS_METERS = 25;

export interface RouteAccessibilitySummary {
  readonly profiles: readonly AccessibilityProfileType[];
  readonly dataCoverage: number;
  readonly warningCodes: readonly AccessibilityWarningCode[];
  readonly communityObstacleIds: readonly string[];
}

export interface RoutePathData {
  readonly coordinates: readonly GeoCoordinate[];
  readonly distanceMeters: number;
  readonly estimatedDurationSeconds: number;
  readonly accessibility: RouteAccessibilitySummary;
  readonly maneuvers?: readonly RouteManeuver[];
  readonly segmentCoverage?: readonly number[];
}

export const KNOWN_DATA_COVERAGE_THRESHOLD = 0.5;

export interface CoverageRun {
  readonly hasData: boolean;
  readonly coordinates: readonly CoordinateTuple[];
}

export interface RoutePosition {
  readonly distanceFromRouteMeters: number;
  readonly distanceAlongMeters: number;
  readonly remainingMeters: number;
  readonly closestPoint: GeoCoordinate;
  readonly routeBearingDegrees: number;
}

export class RoutePath {
  public readonly coordinates: readonly GeoCoordinate[];
  public readonly distanceMeters: number;
  public readonly estimatedDurationSeconds: number;
  public readonly accessibility: RouteAccessibilitySummary;
  public readonly maneuvers: readonly RouteManeuver[];
  public readonly segmentCoverage: readonly number[];
  private readonly cumulativeDistances: readonly number[];

  public constructor(data: RoutePathData) {
    this.coordinates = data.coordinates;
    this.distanceMeters = Math.max(0, data.distanceMeters);
    this.estimatedDurationSeconds = Math.max(0, data.estimatedDurationSeconds);
    this.accessibility = data.accessibility;
    this.maneuvers = data.maneuvers ?? [];
    this.segmentCoverage =
      data.segmentCoverage !== undefined && data.segmentCoverage.length === data.coordinates.length - 1
        ? data.segmentCoverage
        : [];
    this.cumulativeDistances = data.coordinates.reduce<number[]>(
      (distances: number[], coordinate: GeoCoordinate, index: number): number[] => {
        const previous = data.coordinates[index - 1];
        distances.push(previous === undefined ? 0 : (distances[index - 1] ?? 0) + previous.distanceTo(coordinate));
        return distances;
      },
      [],
    );
  }

  public coverageRuns(threshold: number = KNOWN_DATA_COVERAGE_THRESHOLD): CoverageRun[] {
    const runs: { hasData: boolean; coordinates: CoordinateTuple[] }[] = [];
    this.segmentCoverage.forEach((coverage: number, index: number): void => {
      const start = this.coordinates[index];
      const end = this.coordinates[index + 1];
      if (start === undefined || end === undefined) return;
      const hasData = coverage >= threshold;
      const current = runs[runs.length - 1];
      if (current !== undefined && current.hasData === hasData) {
        current.coordinates.push(end.toTuple());
      } else {
        runs.push({ hasData, coordinates: [start.toTuple(), end.toTuple()] });
      }
    });
    return runs;
  }

  public get lineLengthMeters(): number {
    return this.cumulativeDistances[this.cumulativeDistances.length - 1] ?? 0;
  }

  public locate(position: GeoCoordinate): RoutePosition | null {
    const first = this.coordinates[0];
    if (first === undefined) return null;
    if (this.coordinates.length === 1) {
      return {
        distanceFromRouteMeters: position.distanceTo(first),
        distanceAlongMeters: 0,
        remainingMeters: 0,
        closestPoint: first,
        routeBearingDegrees: 0,
      };
    }

    let best: RoutePosition | null = null;
    for (let index = 0; index < this.coordinates.length - 1; index += 1) {
      const start = this.coordinates[index]!;
      const end = this.coordinates[index + 1]!;
      const projection = projectOntoSegment(position, start, end);
      const along = (this.cumulativeDistances[index] ?? 0) + projection.fraction * start.distanceTo(end);
      if (best === null || projection.distanceMeters < best.distanceFromRouteMeters) {
        best = {
          distanceFromRouteMeters: projection.distanceMeters,
          distanceAlongMeters: along,
          remainingMeters: Math.max(0, this.lineLengthMeters - along),
          closestPoint: projection.point,
          routeBearingDegrees: start.bearingTo(end),
        };
      }
    }
    return best;
  }

  public get isEmpty(): boolean {
    return this.coordinates.length === 0;
  }

  public toTuples(): CoordinateTuple[] {
    return this.coordinates.map(
      (coordinate: GeoCoordinate): CoordinateTuple => coordinate.toTuple(),
    );
  }

  public distanceRemainingFrom(currentCoordinate: GeoCoordinate): number {
    if (this.coordinates.length === 0) return 0;
    const closestCoordinateIndex = this.findClosestCoordinateIndex(currentCoordinate);
    const closestCoordinate = this.coordinates[closestCoordinateIndex];
    if (closestCoordinate === undefined) return 0;

    return currentCoordinate.distanceTo(closestCoordinate) +
      this.coordinates.slice(closestCoordinateIndex).reduce(
        (distance: number, coordinate: GeoCoordinate, index: number, coordinates: readonly GeoCoordinate[]): number => {
          const nextCoordinate = coordinates[index + 1];
          return nextCoordinate === undefined
            ? distance
            : distance + coordinate.distanceTo(nextCoordinate);
        },
        0,
      );
  }

  public isArrivalAt(
    currentCoordinate: GeoCoordinate,
    destinationCoordinate: GeoCoordinate,
    radiusMeters: number = ARRIVAL_RADIUS_METERS,
  ): boolean {
    if (currentCoordinate.distanceTo(destinationCoordinate) <= radiusMeters) return true;
    const lastCoordinate = this.coordinates[this.coordinates.length - 1];
    return lastCoordinate !== undefined && currentCoordinate.distanceTo(lastCoordinate) <= radiusMeters;
  }

  private findClosestCoordinateIndex(currentCoordinate: GeoCoordinate): number {
    return this.coordinates.reduce(
      (closestIndex: number, coordinate: GeoCoordinate, index: number): number =>
        coordinate.distanceTo(currentCoordinate) <
        (this.coordinates[closestIndex]?.distanceTo(currentCoordinate) ?? Number.POSITIVE_INFINITY)
          ? index
          : closestIndex,
      0,
    );
  }
}

interface SegmentProjection {
  readonly point: GeoCoordinate;
  readonly fraction: number;
  readonly distanceMeters: number;
}

function projectOntoSegment(position: GeoCoordinate, start: GeoCoordinate, end: GeoCoordinate): SegmentProjection {
  const metersPerDegreeLatitude = 111_320;
  const metersPerDegreeLongitude = metersPerDegreeLatitude * Math.cos((start.latitude * Math.PI) / 180);
  const segmentX = (end.longitude - start.longitude) * metersPerDegreeLongitude;
  const segmentY = (end.latitude - start.latitude) * metersPerDegreeLatitude;
  const pointX = (position.longitude - start.longitude) * metersPerDegreeLongitude;
  const pointY = (position.latitude - start.latitude) * metersPerDegreeLatitude;
  const lengthSquared = segmentX * segmentX + segmentY * segmentY;
  const fraction =
    lengthSquared === 0 ? 0 : Math.min(1, Math.max(0, (pointX * segmentX + pointY * segmentY) / lengthSquared));
  const point = new GeoCoordinate(
    start.latitude + (end.latitude - start.latitude) * fraction,
    start.longitude + (end.longitude - start.longitude) * fraction,
  );
  return { point, fraction, distanceMeters: position.distanceTo(point) };
}
