import {
  MapArea,
  PlaceReview,
  PlaceReviewDraft,
  PlaceReviewsPage,
  RatedPlace,
} from "../../domain/models/PlaceReview";

export interface PlaceReviewRepository {
  list(placeId: string, cursor: string | null, signal?: AbortSignal): Promise<PlaceReviewsPage>;
  saveOwn(accessToken: string, placeId: string, draft: PlaceReviewDraft): Promise<PlaceReview>;
  deleteOwn(accessToken: string, placeId: string): Promise<void>;
  findRatedPlaces(area: MapArea, signal?: AbortSignal): Promise<RatedPlace[]>;
}

export class PlaceReviewRequestError extends Error {
  public constructor(public readonly status: number) {
    super(`Review request failed with status ${status}.`);
    this.name = "PlaceReviewRequestError";
  }
}
