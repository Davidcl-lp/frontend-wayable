import {
  accessibilityProfileTypes,
  AccessibilityProfileType,
} from "../../domain/models/AccessibilityProfile";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import {
  accessibilityWarningCodes,
  AccessibilityWarningCode,
  RoutePath,
} from "../../domain/models/RoutePath";
import { ManeuverType, RouteManeuver, TurnDirection } from "../../domain/models/RouteManeuver";

const maneuverTypes: readonly ManeuverType[] = ["depart", "continue", "turn", "cross", "steps", "arrive"];
const turnDirections: readonly TurnDirection[] = [
  "straight",
  "slight_left",
  "left",
  "sharp_left",
  "slight_right",
  "right",
  "sharp_right",
  "u_turn",
];

interface RouteResponseBody {
  readonly coordinates: unknown[];
  readonly distanceMeters: number;
  readonly estimatedDurationSeconds: number;
  readonly accessibility: {
    readonly profiles: AccessibilityProfileType[];
    readonly dataCoverage: number;
    readonly warningCodes: AccessibilityWarningCode[];
    readonly communityObstacleIds: string[];
  };
}

export class RouteResponseParser {
  public parse(responseBody: unknown): RoutePath {
    const response = this.requireRouteResponse(responseBody);
    return new RoutePath({
      coordinates: response.coordinates.map(
        (coordinate: unknown): GeoCoordinate => this.parseCoordinate(coordinate),
      ),
      distanceMeters: response.distanceMeters,
      estimatedDurationSeconds: response.estimatedDurationSeconds,
      accessibility: response.accessibility,
      maneuvers: this.parseManeuvers(responseBody),
      segmentCoverage: this.parseSegmentCoverage(responseBody),
    });
  }

  private parseManeuvers(responseBody: unknown): RouteManeuver[] {
    if (!this.isRecord(responseBody) || !Array.isArray(responseBody.maneuvers)) return [];
    try {
      return responseBody.maneuvers.map((value: unknown): RouteManeuver => this.parseManeuver(value));
    } catch {
      return [];
    }
  }

  private parseSegmentCoverage(responseBody: unknown): number[] {
    if (!this.isRecord(responseBody) || !Array.isArray(responseBody.segmentCoverage)) return [];
    const values = responseBody.segmentCoverage;
    return values.every((value: unknown): value is number => typeof value === "number" && value >= 0 && value <= 1)
      ? values
      : [];
  }

  private parseManeuver(value: unknown): RouteManeuver {
    if (
      !this.isRecord(value) ||
      !maneuverTypes.includes(value.type as ManeuverType) ||
      !turnDirections.includes(value.direction as TurnDirection) ||
      typeof value.bearingDegrees !== "number" ||
      typeof value.distanceFromStartMeters !== "number" ||
      typeof value.distanceToNextMeters !== "number" ||
      typeof value.pathType !== "string"
    ) {
      throw new TypeError("Invalid maneuver.");
    }
    const crossing = this.isRecord(value.crossing) ? value.crossing : null;
    return {
      type: value.type as ManeuverType,
      direction: value.direction as TurnDirection,
      coordinate: this.parseCoordinate(value.coordinate),
      bearingDegrees: value.bearingDegrees,
      distanceFromStartMeters: value.distanceFromStartMeters,
      distanceToNextMeters: value.distanceToNextMeters,
      pathType: value.pathType,
      streetName: typeof value.streetName === "string" ? value.streetName : null,
      crossing:
        crossing === null
          ? null
          : {
              hasSignals: typeof crossing.hasSignals === "boolean" ? crossing.hasSignals : null,
              hasSoundSignal: typeof crossing.hasSoundSignal === "boolean" ? crossing.hasSoundSignal : null,
              hasTactilePaving: typeof crossing.hasTactilePaving === "boolean" ? crossing.hasTactilePaving : null,
            },
      stepCount: typeof value.stepCount === "number" ? value.stepCount : null,
    };
  }

  private requireRouteResponse(value: unknown): RouteResponseBody {
    if (!this.isRecord(value) || !Array.isArray(value.coordinates)) {
      throw new TypeError("The route API returned an invalid response.");
    }
    const accessibility = value.accessibility;
    if (
      typeof value.distanceMeters !== "number" ||
      !Number.isFinite(value.distanceMeters) ||
      value.distanceMeters < 0 ||
      typeof value.estimatedDurationSeconds !== "number" ||
      !Number.isInteger(value.estimatedDurationSeconds) ||
      value.estimatedDurationSeconds < 0 ||
      !this.isRecord(accessibility) ||
      !Array.isArray(accessibility.profiles) ||
      accessibility.profiles.length === 0 ||
      !accessibility.profiles.every(
        (profile: unknown): profile is AccessibilityProfileType => this.isProfile(profile),
      ) ||
      typeof accessibility.dataCoverage !== "number" ||
      !Number.isFinite(accessibility.dataCoverage) ||
      accessibility.dataCoverage < 0 ||
      accessibility.dataCoverage > 1 ||
      !Array.isArray(accessibility.warningCodes) ||
      !accessibility.warningCodes.every(
        (warning: unknown): warning is AccessibilityWarningCode => this.isWarning(warning),
      ) ||
      !Array.isArray(accessibility.communityObstacleIds) ||
      !accessibility.communityObstacleIds.every(
        (obstacleId: unknown): obstacleId is string => typeof obstacleId === "string",
      )
    ) {
      throw new TypeError("The route API returned invalid accessibility data.");
    }
    return {
      coordinates: value.coordinates,
      distanceMeters: value.distanceMeters,
      estimatedDurationSeconds: value.estimatedDurationSeconds,
      accessibility: {
        profiles: accessibility.profiles,
        dataCoverage: accessibility.dataCoverage,
        warningCodes: accessibility.warningCodes,
        communityObstacleIds: accessibility.communityObstacleIds,
      },
    };
  }

  private parseCoordinate(value: unknown): GeoCoordinate {
    if (!Array.isArray(value) || value.length !== 2 ||
      typeof value[0] !== "number" || typeof value[1] !== "number") {
      throw new TypeError("The route API returned an invalid coordinate.");
    }
    return new GeoCoordinate(value[0], value[1]);
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  private isProfile(value: unknown): value is AccessibilityProfileType {
    return accessibilityProfileTypes.some((profile): boolean => profile === value);
  }

  private isWarning(value: unknown): value is AccessibilityWarningCode {
    return accessibilityWarningCodes.some((warning): boolean => warning === value);
  }
}
