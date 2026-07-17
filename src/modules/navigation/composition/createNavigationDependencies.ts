import { PlanRouteService } from "../application/services/PlanRouteService";
import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { HttpRouteRepository } from "../infrastructure/http/HttpRouteRepository";
import { RouteResponseParser } from "../infrastructure/http/RouteResponseParser";

export interface NavigationDependencies {
  readonly planRouteService: PlanRouteService;
}

export function createNavigationDependencies(): NavigationDependencies {
  const routeRepository = new HttpRouteRepository(
    publicEnvironment.apiBaseUrl,
    new RouteResponseParser(),
  );

  return {
    planRouteService: new PlanRouteService(routeRepository),
  };
}
