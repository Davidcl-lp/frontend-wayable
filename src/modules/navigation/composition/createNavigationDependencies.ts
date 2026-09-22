
import { PlanRouteService } from "../application/services/PlanRouteService";
import { ReverseGeocodeService } from "../application/services/ReverseGeocodeService";
import { SearchPlacesService } from "../application/services/SearchPlacesService";
import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { HttpPlaceSearchRepository } from "../infrastructure/http/HttpPlaceSearchRepository";
import { HttpRouteRepository } from "../infrastructure/http/HttpRouteRepository";
import { PlaceSearchResponseParser } from "../infrastructure/http/PlaceSearchResponseParser";
import { RouteResponseParser } from "../infrastructure/http/RouteResponseParser";

export interface NavigationDependencies {
  readonly searchPlacesService: SearchPlacesService;
  readonly reverseGeocodeService: ReverseGeocodeService;
  readonly planRouteService: PlanRouteService;
}

export function createNavigationDependencies(): NavigationDependencies {
  const placeSearchRepository = new HttpPlaceSearchRepository(
    "/api/places",
    new PlaceSearchResponseParser(),
  );
  const routeResponseParser = new RouteResponseParser();
  const routeRepository = new HttpRouteRepository(
    publicEnvironment.apiBaseUrl,
    routeResponseParser,
  );

  return {
    searchPlacesService: new SearchPlacesService(placeSearchRepository),
    reverseGeocodeService: new ReverseGeocodeService(placeSearchRepository),
    planRouteService: new PlanRouteService(routeRepository),
  };
}
