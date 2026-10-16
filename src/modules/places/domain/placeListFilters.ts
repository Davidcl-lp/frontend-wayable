import { NearbyPlace } from "./models/NearbyPlace";

export type PlaceListSort = "distance" | "rating";

export interface PlaceListFilters {
  readonly text: string;
  readonly accessibleOnly: boolean;
  readonly openOnly: boolean;
  readonly sort: PlaceListSort;
}

export const defaultPlaceListFilters: PlaceListFilters = {
  text: "",
  accessibleOnly: false,
  openOnly: false,
  sort: "distance",
};

const accessibleAverageRating = 4;

function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export function isWheelchairFriendly(place: NearbyPlace): boolean {
  const average = place.reviewSummary.averageRating;
  return place.wheelchair === "yes" || place.wheelchair === "limited" || (average !== null && average >= accessibleAverageRating);
}

export function applyPlaceListFilters(
  places: readonly NearbyPlace[],
  filters: PlaceListFilters,
): NearbyPlace[] {
  const text = normalize(filters.text);
  const matching = places.filter((place: NearbyPlace): boolean =>
    (text.length === 0 || normalize(`${place.name} ${place.category ?? ""}`).includes(text)) &&
    (!filters.accessibleOnly || isWheelchairFriendly(place)) &&
    (!filters.openOnly || place.openingStatus === "open"));
  if (filters.sort === "distance") return matching;
  return [...matching].sort((first: NearbyPlace, second: NearbyPlace): number =>
    (second.reviewSummary.averageRating ?? 0) - (first.reviewSummary.averageRating ?? 0) ||
    second.reviewSummary.reviewCount - first.reviewSummary.reviewCount ||
    first.distanceMeters - second.distanceMeters);
}

export function hasActivePlaceListFilters(filters: PlaceListFilters): boolean {
  return filters.text.trim().length > 0 || filters.accessibleOnly || filters.openOnly;
}
