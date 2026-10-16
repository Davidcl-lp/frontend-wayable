import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";

export type AccessibilityAnswer = "yes" | "limited" | "no" | "unknown";
export type OpeningStatus = "open" | "closed" | "unknown";

export interface OpeningInterval {
  readonly opens: string;
  readonly closes: string;
}

export interface DailyOpeningHours {
  readonly date: string;
  readonly intervals: readonly OpeningInterval[];
}

export interface OpeningSchedule {
  readonly raw: string;
  readonly isInterpreted: boolean;
  readonly status: OpeningStatus;
  readonly nextChange: { readonly daysFromToday: number; readonly at: string } | null;
  readonly days: readonly DailyOpeningHours[];
}

export interface PlaceAccessibility {
  readonly entrance: AccessibilityAnswer;
  readonly toilets: AccessibilityAnswer;
  readonly description?: string;
}

export interface PlacePhoto {
  readonly imageUrl: string;
  readonly sourcePageUrl: string;
  readonly author?: string;
  readonly license?: string;
}

export interface PlaceDetails {
  readonly id: string;
  readonly name: string;
  readonly category?: string;
  readonly address?: string;
  readonly coordinate: GeoCoordinate;
  readonly openingHours: OpeningSchedule | null;
  readonly phone?: string;
  readonly website?: string;
  readonly accessibility: PlaceAccessibility;
  readonly photo: PlacePhoto | null;
}
