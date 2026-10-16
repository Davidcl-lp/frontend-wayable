import { AccessibilityRatingValue } from "@/shared/accessibilityRatingScale";

export const maximumReviewCommentLength = 1_000;

export interface PlaceReview {
  readonly id: string;
  readonly authorId: string;
  readonly authorDisplayName: string;
  readonly rating: AccessibilityRatingValue;
  readonly comment: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface PlaceReviewSummary {
  readonly reviewCount: number;
  readonly averageRating: number | null;
}

export interface PlaceReviewsPage {
  readonly summary: PlaceReviewSummary;
  readonly reviews: readonly PlaceReview[];
  readonly nextCursor: string | null;
}

export interface PlaceReviewDraft {
  readonly rating: AccessibilityRatingValue;
  readonly comment: string;
}

export interface RatedPlace {
  readonly placeId: string;
  readonly name: string;
  readonly category: string | null;
  readonly latitude: number;
  readonly longitude: number;
  readonly summary: PlaceReviewSummary;
}

export interface MapArea {
  readonly south: number;
  readonly west: number;
  readonly north: number;
  readonly east: number;
}
