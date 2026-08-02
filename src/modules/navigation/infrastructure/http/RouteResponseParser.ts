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

interface RouteResponseBody {
  readonly coordinates: unknown[];
  readonly distanceMeters: number;
  readonly estimatedDurationSeconds: number;
  readonly accessibility: {
    readonly profile: AccessibilityProfileType;
    readonly dataCoverage: number;
    readonly warningCodes: AccessibilityWarningCode[];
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
    });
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
      !this.isProfile(accessibility.profile) ||
      typeof accessibility.dataCoverage !== "number" ||
      !Number.isFinite(accessibility.dataCoverage) ||
      accessibility.dataCoverage < 0 ||
      accessibility.dataCoverage > 1 ||
      !Array.isArray(accessibility.warningCodes) ||
      !accessibility.warningCodes.every(
        (warning: unknown): warning is AccessibilityWarningCode => this.isWarning(warning),
      )
    ) {
      throw new TypeError("The route API returned invalid accessibility data.");
    }
    return {
      coordinates: value.coordinates,
      distanceMeters: value.distanceMeters,
      estimatedDurationSeconds: value.estimatedDurationSeconds,
      accessibility: {
        profile: accessibility.profile,
        dataCoverage: accessibility.dataCoverage,
        warningCodes: accessibility.warningCodes,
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
    return accessibilityProfileTypes.some((profile: AccessibilityProfileType): boolean => profile === value);
  }

  private isWarning(value: unknown): value is AccessibilityWarningCode {
    return accessibilityWarningCodes.some((warning: AccessibilityWarningCode): boolean => warning === value);
  }
}
