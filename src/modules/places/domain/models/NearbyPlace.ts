import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { AccessibilityAnswer, OpeningStatus } from "./PlaceDetails";
import { PlaceReviewSummary } from "./PlaceReview";

export const placeCategoryGroups = [
  "food",
  "health",
  "shopping",
  "culture",
  "leisure",
  "services",
  "lodging",
  "toilets",
] as const;

export type PlaceCategoryGroup = (typeof placeCategoryGroups)[number];

export function isPlaceCategoryGroup(value: string): value is PlaceCategoryGroup {
  return (placeCategoryGroups as readonly string[]).includes(value);
}

export const placeCategoryGroupLabels: Readonly<Record<PlaceCategoryGroup, string>> = {
  food: "Comer y beber",
  health: "Salud",
  shopping: "Compras",
  culture: "Cultura",
  leisure: "Ocio y aire libre",
  services: "Servicios públicos",
  lodging: "Alojamiento",
  toilets: "Aseos",
};

export interface NearbyPlace {
  readonly placeId: string;
  readonly name: string;
  readonly group: PlaceCategoryGroup;
  readonly category: string | null;
  readonly address: string | null;
  readonly coordinate: GeoCoordinate;
  readonly distanceMeters: number;
  readonly wheelchair: AccessibilityAnswer;
  readonly openingStatus: OpeningStatus | null;
  readonly reviewSummary: PlaceReviewSummary;
}

export interface NearbyPlacesQuery {
  readonly center: GeoCoordinate;
  readonly group: PlaceCategoryGroup | null;
}
