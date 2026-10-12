import {
  MapArea,
  PlaceReview,
  PlaceReviewDraft,
  PlaceReviewsPage,
  RatedPlace,
} from "../../domain/models/PlaceReview";
import { PlaceReviewRepository } from "../repositories/PlaceReviewRepository";

export class ListPlaceReviewsService {
  public constructor(private readonly repository: PlaceReviewRepository) {}

  public execute(placeId: string, cursor: string | null, signal?: AbortSignal): Promise<PlaceReviewsPage> {
    return this.repository.list(placeId, cursor, signal);
  }
}

export class SaveOwnPlaceReviewService {
  public constructor(private readonly repository: PlaceReviewRepository) {}

  public execute(accessToken: string, placeId: string, draft: PlaceReviewDraft): Promise<PlaceReview> {
    return this.repository.saveOwn(accessToken, placeId, {
      rating: draft.rating,
      comment: draft.comment.trim(),
    });
  }
}

export class DeleteOwnPlaceReviewService {
  public constructor(private readonly repository: PlaceReviewRepository) {}

  public execute(accessToken: string, placeId: string): Promise<void> {
    return this.repository.deleteOwn(accessToken, placeId);
  }
}

export class ListRatedPlacesService {
  public constructor(private readonly repository: PlaceReviewRepository) {}

  public execute(area: MapArea, signal?: AbortSignal): Promise<RatedPlace[]> {
    return this.repository.findRatedPlaces(area, signal);
  }
}
