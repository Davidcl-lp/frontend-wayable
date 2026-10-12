import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { GetPlaceDetailsService } from "../application/services/GetPlaceDetailsService";
import {
  DeleteOwnPlaceReviewService,
  ListPlaceReviewsService,
  ListRatedPlacesService,
  SaveOwnPlaceReviewService,
} from "../application/services/PlaceReviewServices";
import { HttpPlaceDetailsRepository } from "../infrastructure/http/HttpPlaceDetailsRepository";
import { HttpPlaceReviewRepository } from "../infrastructure/http/HttpPlaceReviewRepository";
import { PlaceDetailsResponseParser } from "../infrastructure/http/PlaceDetailsResponseParser";

export interface PlaceDependencies {
  readonly getPlaceDetailsService: GetPlaceDetailsService;
  readonly listPlaceReviewsService: ListPlaceReviewsService;
  readonly saveOwnPlaceReviewService: SaveOwnPlaceReviewService;
  readonly deleteOwnPlaceReviewService: DeleteOwnPlaceReviewService;
  readonly listRatedPlacesService: ListRatedPlacesService;
}

export function createPlaceDependencies(): PlaceDependencies {
  const reviewRepository = new HttpPlaceReviewRepository(publicEnvironment.apiBaseUrl);
  return {
    getPlaceDetailsService: new GetPlaceDetailsService(
      new HttpPlaceDetailsRepository(publicEnvironment.apiBaseUrl, new PlaceDetailsResponseParser()),
    ),
    listPlaceReviewsService: new ListPlaceReviewsService(reviewRepository),
    saveOwnPlaceReviewService: new SaveOwnPlaceReviewService(reviewRepository),
    deleteOwnPlaceReviewService: new DeleteOwnPlaceReviewService(reviewRepository),
    listRatedPlacesService: new ListRatedPlacesService(reviewRepository),
  };
}
