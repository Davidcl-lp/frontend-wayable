import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import {
  NearbyPlaceRepository,
  NearbyPlacesRequestError,
} from "../../application/repositories/NearbyPlaceRepository";
import { AccessibilityAnswer, OpeningStatus } from "../../domain/models/PlaceDetails";
import { isPlaceCategoryGroup, NearbyPlace, NearbyPlacesQuery } from "../../domain/models/NearbyPlace";
import { PlaceReviewSummary } from "../../domain/models/PlaceReview";

type UnknownRecord = Record<string, unknown>;

const accessibilityAnswers: readonly AccessibilityAnswer[] = ["yes", "limited", "no", "unknown"];
const openingStatuses: readonly OpeningStatus[] = ["open", "closed", "unknown"];

export class HttpNearbyPlaceRepository implements NearbyPlaceRepository {
  public constructor(private readonly apiBaseUrl: string) {}

  public async findNearby(query: NearbyPlacesQuery, signal?: AbortSignal): Promise<NearbyPlace[]> {
    const url = new URL("/api/place-details/nearby", this.apiBaseUrl);
    url.searchParams.set("latitude", query.center.latitude.toFixed(5));
    url.searchParams.set("longitude", query.center.longitude.toFixed(5));
    if (query.group !== null) url.searchParams.set("group", query.group);

    let response: Response;
    try {
      response = await fetch(url, { headers: { Accept: "application/json" }, ...(signal === undefined ? {} : { signal }) });
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
      throw new NearbyPlacesRequestError(0);
    }
    if (!response.ok) throw new NearbyPlacesRequestError(response.status);
    const body: unknown = await response.json();
    const places = this.isRecord(body) && Array.isArray(body.places) ? body.places : [];
    return places.flatMap((place: unknown): NearbyPlace[] => {
      const parsed = this.place(place);
      return parsed === null ? [] : [parsed];
    });
  }

  private place(value: unknown): NearbyPlace | null {
    if (
      !this.isRecord(value) ||
      typeof value.placeId !== "string" ||
      !/^(node|way|relation)-\d{1,15}$/.test(value.placeId) ||
      typeof value.name !== "string" ||
      typeof value.group !== "string" ||
      !isPlaceCategoryGroup(value.group) ||
      typeof value.latitude !== "number" ||
      typeof value.longitude !== "number" ||
      typeof value.distanceMeters !== "number"
    ) {
      return null;
    }
    return {
      placeId: value.placeId,
      name: value.name,
      group: value.group,
      category: typeof value.category === "string" ? value.category : null,
      address: typeof value.address === "string" ? value.address : null,
      coordinate: new GeoCoordinate(value.latitude, value.longitude),
      distanceMeters: value.distanceMeters,
      wheelchair: accessibilityAnswers.find((answer: AccessibilityAnswer): boolean => answer === value.wheelchair) ?? "unknown",
      openingStatus: openingStatuses.find((status: OpeningStatus): boolean => status === value.openingStatus) ?? null,
      reviewSummary: this.summary(value.reviewSummary),
    };
  }

  private summary(value: unknown): PlaceReviewSummary {
    const record = this.isRecord(value) ? value : {};
    const average = record.averageRating;
    return {
      reviewCount: typeof record.reviewCount === "number" ? record.reviewCount : 0,
      averageRating: typeof average === "number" && average >= 1 && average <= 5 ? average : null,
    };
  }

  private isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
}
