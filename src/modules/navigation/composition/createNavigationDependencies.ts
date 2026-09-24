import { GetCurrentLocationService } from "../application/services/GetCurrentLocationService";
import { PlanRouteService } from "../application/services/PlanRouteService";
import { ReverseGeocodeService } from "../application/services/ReverseGeocodeService";
import { SearchPlacesService } from "../application/services/SearchPlacesService";
import { WatchCurrentLocationService } from "../application/services/WatchCurrentLocationService";
import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { CompassRepository } from "../application/repositories/CompassRepository";
import { BrowserCompassRepository } from "../infrastructure/browser/BrowserCompassRepository";
import { BrowserGeolocationRepository } from "../infrastructure/browser/BrowserGeolocationRepository";
import { HttpPlaceSearchRepository } from "../infrastructure/http/HttpPlaceSearchRepository";
import { HttpRouteRepository } from "../infrastructure/http/HttpRouteRepository";
import { PlaceSearchResponseParser } from "../infrastructure/http/PlaceSearchResponseParser";
import { RouteResponseParser } from "../infrastructure/http/RouteResponseParser";

export interface NavigationDependencies {
  readonly searchPlacesService: SearchPlacesService;
  readonly reverseGeocodeService: ReverseGeocodeService;
  readonly getCurrentLocationService: GetCurrentLocationService;
  readonly watchCurrentLocationService: WatchCurrentLocationService;
  readonly planRouteService: PlanRouteService;
  readonly compass: CompassRepository;
}

export function createNavigationDependencies(): NavigationDependencies {
  const placeSearchRepository = new HttpPlaceSearchRepository(
    "/api/places",
    new PlaceSearchResponseParser(),
  );
  const geolocationRepository = new BrowserGeolocationRepository();
  const routeResponseParser = new RouteResponseParser();
  const routeRepository = new HttpRouteRepository(
    publicEnvironment.apiBaseUrl,
    routeResponseParser,
  );

  return {
    searchPlacesService: new SearchPlacesService(placeSearchRepository),
    reverseGeocodeService: new ReverseGeocodeService(placeSearchRepository),
    getCurrentLocationService: new GetCurrentLocationService(
      geolocationRepository,
    ),
    watchCurrentLocationService: new WatchCurrentLocationService(
      geolocationRepository,
    ),
    planRouteService: new PlanRouteService(routeRepository),
    compass: new BrowserCompassRepository(),
  };
}
