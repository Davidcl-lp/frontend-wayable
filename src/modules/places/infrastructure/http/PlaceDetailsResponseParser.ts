import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import {
  AccessibilityAnswer,
  DailyOpeningHours,
  OpeningInterval,
  OpeningSchedule,
  OpeningStatus,
  PlaceAccessibility,
  PlaceDetails,
  PlacePhoto,
} from "../../domain/models/PlaceDetails";

type UnknownRecord = Record<string, unknown>;

const accessibilityAnswers: readonly AccessibilityAnswer[] = ["yes", "limited", "no", "unknown"];
const openingStatuses: readonly OpeningStatus[] = ["open", "closed", "unknown"];
const localTimePattern = /^\d{2}:\d{2}$/;

export class PlaceDetailsResponseParser {
  public parse(value: unknown): PlaceDetails {
    const record = this.requireRecord(value);
    const category = this.optionalString(record.category);
    const address = this.optionalString(record.address);
    const phone = this.optionalString(record.phone);
    const website = this.optionalWebUrl(record.website);

    return {
      id: this.requireString(record.id),
      name: this.requireString(record.name),
      ...(category === undefined ? {} : { category }),
      ...(address === undefined ? {} : { address }),
      coordinate: new GeoCoordinate(this.requireNumber(record.latitude), this.requireNumber(record.longitude)),
      openingHours: record.openingHours === null ? null : this.openingSchedule(record.openingHours),
      ...(phone === undefined ? {} : { phone }),
      ...(website === undefined ? {} : { website }),
      accessibility: this.accessibility(record.accessibility),
      photo: record.photo === null ? null : this.photo(record.photo),
    };
  }

  private openingSchedule(value: unknown): OpeningSchedule | null {
    if (!this.isRecord(value) || typeof value.raw !== "string") return null;
    const nextChange = this.isRecord(value.nextChange) &&
      typeof value.nextChange.daysFromToday === "number" &&
      typeof value.nextChange.at === "string" &&
      localTimePattern.test(value.nextChange.at)
      ? { daysFromToday: value.nextChange.daysFromToday, at: value.nextChange.at }
      : null;
    return {
      raw: value.raw,
      isInterpreted: value.isInterpreted === true,
      status: this.oneOf(value.status, openingStatuses, "unknown"),
      nextChange,
      days: Array.isArray(value.days) ? value.days.flatMap((day: unknown): DailyOpeningHours[] => this.day(day)) : [],
    };
  }

  private day(value: unknown): DailyOpeningHours[] {
    if (!this.isRecord(value) || typeof value.date !== "string" || !Array.isArray(value.intervals)) return [];
    const intervals = value.intervals.flatMap((interval: unknown): OpeningInterval[] =>
      this.isRecord(interval) &&
      typeof interval.opens === "string" &&
      typeof interval.closes === "string" &&
      localTimePattern.test(interval.opens) &&
      localTimePattern.test(interval.closes)
        ? [{ opens: interval.opens, closes: interval.closes }]
        : [],
    );
    return [{ date: value.date, intervals }];
  }

  private accessibility(value: unknown): PlaceAccessibility {
    const record = this.isRecord(value) ? value : {};
    const description = this.optionalString(record.description);
    return {
      entrance: this.oneOf(record.entrance, accessibilityAnswers, "unknown"),
      toilets: this.oneOf(record.toilets, accessibilityAnswers, "unknown"),
      ...(description === undefined ? {} : { description }),
    };
  }

  private photo(value: unknown): PlacePhoto | null {
    if (!this.isRecord(value)) return null;
    const imageUrl = this.optionalWebUrl(value.imageUrl);
    const sourcePageUrl = this.optionalWebUrl(value.sourcePageUrl);
    if (imageUrl === undefined || sourcePageUrl === undefined) return null;
    const author = this.optionalString(value.author);
    const license = this.optionalString(value.license);
    return {
      imageUrl,
      sourcePageUrl,
      ...(author === undefined ? {} : { author }),
      ...(license === undefined ? {} : { license }),
    };
  }

  private oneOf<Value extends string>(value: unknown, allowed: readonly Value[], fallback: Value): Value {
    return allowed.find((candidate: Value): boolean => candidate === value) ?? fallback;
  }

  private optionalWebUrl(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
    } catch {
      return undefined;
    }
  }

  private optionalString(value: unknown): string | undefined {
    return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
  }

  private requireString(value: unknown): string {
    if (typeof value !== "string" || value.length === 0) throw new TypeError("Invalid place details.");
    return value;
  }

  private requireNumber(value: unknown): number {
    if (typeof value !== "number" || !Number.isFinite(value)) throw new TypeError("Invalid place details.");
    return value;
  }

  private requireRecord(value: unknown): UnknownRecord {
    if (!this.isRecord(value)) throw new TypeError("Invalid place details.");
    return value;
  }

  private isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
}
