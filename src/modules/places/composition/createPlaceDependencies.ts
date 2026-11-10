import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { GetPlaceDetailsService } from "../application/services/GetPlaceDetailsService";
import { ListNearbyPlacesService } from "../application/services/ListNearbyPlacesService";
import {
  AnswerPlaceQuestionService,
  GetOwnPlaceAnswersService,
  GetPlaceAnswersService,
} from "../application/services/PlaceAnswerServices";
import {
  DeleteOwnPlaceReviewService,
  ListPlaceReviewsService,
  ListRatedPlacesService,
  SaveOwnPlaceReviewService,
} from "../application/services/PlaceReviewServices";
import { HttpNearbyPlaceRepository } from "../infrastructure/http/HttpNearbyPlaceRepository";
import { HttpPlaceAnswerRepository } from "../infrastructure/http/HttpPlaceAnswerRepository";
import { HttpPlaceDetailsRepository } from "../infrastructure/http/HttpPlaceDetailsRepository";
import { HttpPlaceReviewRepository } from "../infrastructure/http/HttpPlaceReviewRepository";
import { PlaceDetailsResponseParser } from "../infrastructure/http/PlaceDetailsResponseParser";

export interface PlaceDependencies {
  readonly getPlaceDetailsService: GetPlaceDetailsService;
  readonly listPlaceReviewsService: ListPlaceReviewsService;
  readonly saveOwnPlaceReviewService: SaveOwnPlaceReviewService;
  readonly deleteOwnPlaceReviewService: DeleteOwnPlaceReviewService;
  readonly listRatedPlacesService: ListRatedPlacesService;
  readonly getPlaceAnswersService: GetPlaceAnswersService;
  readonly getOwnPlaceAnswersService: GetOwnPlaceAnswersService;
  readonly answerPlaceQuestionService: AnswerPlaceQuestionService;
  readonly listNearbyPlacesService: ListNearbyPlacesService;
}

export function createPlaceDependencies(): PlaceDependencies {
  const reviewRepository = new HttpPlaceReviewRepository(publicEnvironment.apiBaseUrl);
  const answerRepository = new HttpPlaceAnswerRepository(publicEnvironment.apiBaseUrl);
  return {
    getPlaceDetailsService: new GetPlaceDetailsService(
      new HttpPlaceDetailsRepository(publicEnvironment.apiBaseUrl, new PlaceDetailsResponseParser()),
    ),
    listPlaceReviewsService: new ListPlaceReviewsService(reviewRepository),
    saveOwnPlaceReviewService: new SaveOwnPlaceReviewService(reviewRepository),
    deleteOwnPlaceReviewService: new DeleteOwnPlaceReviewService(reviewRepository),
    listRatedPlacesService: new ListRatedPlacesService(reviewRepository),
    getPlaceAnswersService: new GetPlaceAnswersService(answerRepository),
    getOwnPlaceAnswersService: new GetOwnPlaceAnswersService(answerRepository),
    answerPlaceQuestionService: new AnswerPlaceQuestionService(answerRepository),
    listNearbyPlacesService: new ListNearbyPlacesService(new HttpNearbyPlaceRepository(publicEnvironment.apiBaseUrl)),
  };
}
