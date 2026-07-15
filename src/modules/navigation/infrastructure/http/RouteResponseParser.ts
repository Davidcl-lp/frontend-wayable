import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { RoutePath } from "../../domain/models/RoutePath";

interface RouteResponseBody {
  readonly coordinates: unknown[];
  readonly distanceMeters: number;
}

export class RouteResponseParser {
  public parse(responseBody: unknown): RoutePath {
    const response = this.requireRouteResponse(responseBody);
    return new RoutePath({
      coordinates: response.coordinates.map(
        (coordinate: unknown): GeoCoordinate => this.parseCoordinate(coordinate),
      ),
      distanceMeters: response.distanceMeters,
    });
  }

  private requireRouteResponse(value: unknown): RouteResponseBody {
    if (!this.isRecord(value) || !Array.isArray(value.coordinates)) {
      throw new TypeError("The route API returned an invalid response.");
    }
    if (
      typeof value.distanceMeters !== "number" ||
      !Number.isFinite(value.distanceMeters) ||
      value.distanceMeters < 0
    ) {
      throw new TypeError("The route API returned an invalid distance.");
    }
    return {
      coordinates: value.coordinates,
      distanceMeters: value.distanceMeters,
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
}
