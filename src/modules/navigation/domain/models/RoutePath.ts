import { AccessibilityProfileType } from "./AccessibilityProfile";
import { CoordinateTuple, GeoCoordinate } from "./GeoCoordinate";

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
] as const;

export type AccessibilityWarningCode =
  (typeof accessibilityWarningCodes)[number];

export interface RouteAccessibilitySummary {
  readonly profile: AccessibilityProfileType;
  readonly dataCoverage: number;
  readonly warningCodes: readonly AccessibilityWarningCode[];
}

export interface RoutePathData {
  readonly coordinates: readonly GeoCoordinate[];
  readonly distanceMeters: number;
  readonly estimatedDurationSeconds: number;
  readonly accessibility: RouteAccessibilitySummary;
}

export class RoutePath {
  public readonly coordinates: readonly GeoCoordinate[];
  public readonly distanceMeters: number;
  public readonly estimatedDurationSeconds: number;
  public readonly accessibility: RouteAccessibilitySummary;

  public constructor(data: RoutePathData) {
    this.coordinates = data.coordinates;
    this.distanceMeters = Math.max(0, data.distanceMeters);
    this.estimatedDurationSeconds = Math.max(0, data.estimatedDurationSeconds);
    this.accessibility = data.accessibility;
  }

  public get isEmpty(): boolean {
    return this.coordinates.length === 0;
  }

  public toTuples(): CoordinateTuple[] {
    return this.coordinates.map(
      (coordinate: GeoCoordinate): CoordinateTuple => coordinate.toTuple(),
    );
  }
}
