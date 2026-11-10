import { AccessibilityProfileType } from "../../domain/models/AccessibilityProfile";
import { MapLocation } from "../../domain/models/MapLocation";
import { RoutePath } from "../../domain/models/RoutePath";
import { RouteRepository } from "../repositories/RouteRepository";

export interface PlanRouteRequest {
  readonly origin: MapLocation;
  readonly destination: MapLocation;
  readonly accessibilityProfiles: readonly AccessibilityProfileType[];
  readonly signal?: AbortSignal;
}

export class PlanRouteService {
  public constructor(private readonly routeRepository: RouteRepository) {}

  public async execute(request: PlanRouteRequest): Promise<RoutePath> {
    return this.routeRepository.findRoute({
      origin: request.origin.coordinate,
      destination: request.destination.coordinate,
      accessibilityProfiles: request.accessibilityProfiles,
      ...(request.signal === undefined ? {} : { signal: request.signal }),
    });
  }
}
