import { AccessibilityRatingValue, accessibilityRatingScale } from "@/shared/accessibilityRatingScale";
import {
  PlaceReviewRepository,
  PlaceReviewRequestError,
} from "../../application/repositories/PlaceReviewRepository";
import {
  MapArea,
  PlaceReview,
  PlaceReviewDraft,
  PlaceReviewsPage,
  PlaceReviewSummary,
  RatedPlace,
} from "../../domain/models/PlaceReview";

type UnknownRecord = Record<string, unknown>;

export class HttpPlaceReviewRepository implements PlaceReviewRepository {
  public constructor(private readonly apiBaseUrl: string) {}

  public async list(placeId: string, cursor: string | null, signal?: AbortSignal): Promise<PlaceReviewsPage> {
    const url = this.reviewsUrl(placeId);
    if (cursor !== null) url.searchParams.set("cursor", cursor);
    const body = await this.send(url, { headers: { Accept: "application/json" }, ...(signal === undefined ? {} : { signal }) });
    const record = this.requireRecord(body);
    return {
      summary: this.summary(record.summary),
      reviews: Array.isArray(record.reviews)
        ? record.reviews.flatMap((review: unknown): PlaceReview[] => {
          const parsed = this.review(review);
          return parsed === null ? [] : [parsed];
        })
        : [],
      nextCursor: typeof record.nextCursor === "string" ? record.nextCursor : null,
    };
  }

  public async saveOwn(accessToken: string, placeId: string, draft: PlaceReviewDraft): Promise<PlaceReview> {
    const body = await this.send(new URL(`${this.reviewsUrl(placeId).pathname}/me`, this.apiBaseUrl), {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ rating: draft.rating, comment: draft.comment.length === 0 ? null : draft.comment }),
    });
    const review = this.review(body);
    if (review === null) throw new PlaceReviewRequestError(502);
    return review;
  }

  public async deleteOwn(accessToken: string, placeId: string): Promise<void> {
    await this.send(new URL(`${this.reviewsUrl(placeId).pathname}/me`, this.apiBaseUrl), {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  }

  public async findRatedPlaces(area: MapArea, signal?: AbortSignal): Promise<RatedPlace[]> {
    const url = new URL("/api/place-details/rated", this.apiBaseUrl);
    url.search = new URLSearchParams({
      south: String(area.south),
      west: String(area.west),
      north: String(area.north),
      east: String(area.east),
    }).toString();
    const body = await this.send(url, { headers: { Accept: "application/json" }, ...(signal === undefined ? {} : { signal }) });
    const record = this.requireRecord(body);
    if (!Array.isArray(record.places)) return [];
    return record.places.flatMap((place: unknown): RatedPlace[] => {
      if (
        !this.isRecord(place) ||
        typeof place.placeId !== "string" ||
        !/^(node|way|relation)-\d{1,15}$/.test(place.placeId) ||
        typeof place.name !== "string" ||
        typeof place.latitude !== "number" ||
        typeof place.longitude !== "number"
      ) {
        return [];
      }
      return [{
        placeId: place.placeId,
        name: place.name,
        category: typeof place.category === "string" ? place.category : null,
        latitude: place.latitude,
        longitude: place.longitude,
        summary: this.summary(place.summary),
      }];
    });
  }

  private reviewsUrl(placeId: string): URL {
    return new URL(`/api/place-details/${encodeURIComponent(placeId)}/reviews`, this.apiBaseUrl);
  }

  private async send(url: URL, init: RequestInit): Promise<unknown> {
    let response: Response;
    try {
      response = await fetch(url, init);
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
      throw new PlaceReviewRequestError(0);
    }
    if (!response.ok) throw new PlaceReviewRequestError(response.status);
    return response.status === 204 ? null : response.json();
  }

  private summary(value: unknown): PlaceReviewSummary {
    const record = this.isRecord(value) ? value : {};
    const average = record.averageRating;
    return {
      reviewCount: typeof record.reviewCount === "number" ? record.reviewCount : 0,
      averageRating: typeof average === "number" && average >= 1 && average <= 5 ? average : null,
    };
  }

  private review(value: unknown): PlaceReview | null {
    if (!this.isRecord(value)) return null;
    const rating = accessibilityRatingScale.find((option: AccessibilityRatingValue): boolean => option === value.rating);
    const createdAt = this.date(value.createdAt);
    const updatedAt = this.date(value.updatedAt);
    if (
      typeof value.id !== "string" ||
      typeof value.authorId !== "string" ||
      typeof value.authorDisplayName !== "string" ||
      rating === undefined ||
      createdAt === null ||
      updatedAt === null
    ) {
      return null;
    }
    return {
      id: value.id,
      authorId: value.authorId,
      authorDisplayName: value.authorDisplayName,
      rating,
      comment: typeof value.comment === "string" && value.comment.length > 0 ? value.comment : null,
      createdAt,
      updatedAt,
    };
  }

  private date(value: unknown): Date | null {
    if (typeof value !== "string") return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  private requireRecord(value: unknown): UnknownRecord {
    if (!this.isRecord(value)) throw new PlaceReviewRequestError(502);
    return value;
  }

  private isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
}
