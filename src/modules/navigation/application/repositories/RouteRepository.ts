import { AccessibilityProfileType } from "../../domain/models/AccessibilityProfile";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { RoutePath } from "../../domain/models/RoutePath";

export interface FindRouteRequest {
  readonly origin: GeoCoordinate;
  readonly destination: GeoCoordinate;
  readonly accessibilityProfiles: readonly AccessibilityProfileType[];
  readonly signal?: AbortSignal;
}

export interface RouteRepository {
  findRoute(request: FindRouteRequest): Promise<RoutePath>;
}
