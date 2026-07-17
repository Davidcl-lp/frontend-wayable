import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { RoutePath } from "../../domain/models/RoutePath";
import { RouteRepository } from "../repositories/RouteRepository";

export interface PlanRouteRequest {
  readonly origin: GeoCoordinate;
  readonly destination: GeoCoordinate;
  readonly signal?: AbortSignal;
}

export class PlanRouteService {
  public constructor(private readonly routeRepository: RouteRepository) {}

  public async execute(request: PlanRouteRequest): Promise<RoutePath> {
    return this.routeRepository.findRoute({
      origin: request.origin,
      destination: request.destination,
      ...(request.signal === undefined ? {} : { signal: request.signal }),
    });
  }
}
