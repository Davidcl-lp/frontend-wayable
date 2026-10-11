import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { GetPlaceDetailsService } from "../application/services/GetPlaceDetailsService";
import { HttpPlaceDetailsRepository } from "../infrastructure/http/HttpPlaceDetailsRepository";
import { PlaceDetailsResponseParser } from "../infrastructure/http/PlaceDetailsResponseParser";

export interface PlaceDependencies {
  readonly getPlaceDetailsService: GetPlaceDetailsService;
}

export function createPlaceDependencies(): PlaceDependencies {
  return {
    getPlaceDetailsService: new GetPlaceDetailsService(
      new HttpPlaceDetailsRepository(publicEnvironment.apiBaseUrl, new PlaceDetailsResponseParser()),
    ),
  };
}
