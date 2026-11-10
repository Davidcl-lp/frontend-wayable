import { describe, expect, it } from "vitest";
import {
  applyPlaceListFilters,
  defaultPlaceListFilters,
  hasActivePlaceListFilters,
  isWheelchairFriendly,
  PlaceListFilters,
} from "@/modules/places/domain/placeListFilters";
import { isPlaceCategoryGroup, NearbyPlace } from "@/modules/places/domain/models/NearbyPlace";
import {
  describeDay,
  describeEntrance,
  describeIntervals,
  describeOpeningStatus,
  describeToilets,
} from "@/modules/places/presentation/placeDetailsText";
import { OpeningSchedule } from "@/modules/places/domain/models/PlaceDetails";
import { pointAt } from "../support/fixtures";

function createPlace(overrides: Partial<NearbyPlace> = {}): NearbyPlace {
  return {
    placeId: "node-1",
    name: "Cafetería",
    group: "food",
    category: "Cafetería",
    address: null,
    coordinate: pointAt(0),
    distanceMeters: 100,
    wheelchair: "unknown",
    openingStatus: null,
    reviewSummary: { reviewCount: 0, averageRating: null },
    ...overrides,
  };
}

function filters(overrides: Partial<PlaceListFilters>): PlaceListFilters {
  return { ...defaultPlaceListFilters, ...overrides };
}

describe("isWheelchairFriendly", (): void => {
  it.each([
    ["yes", null, true],
    ["limited", null, true],
    ["no", null, false],
    ["unknown", null, false],
    ["no", 4, true],
    ["unknown", 3.9, false],
  ] as const)("map data %s with rating %s gives %s", (wheelchair, averageRating, expected): void => {
    const place = createPlace({ wheelchair, reviewSummary: { reviewCount: 1, averageRating } });
    expect(isWheelchairFriendly(place)).toBe(expected);
  });
});

describe("applyPlaceListFilters", (): void => {
  const places = [
    createPlace({ placeId: "a", name: "Farmacia Triana", category: "Farmacia", distanceMeters: 50, wheelchair: "yes", openingStatus: "open" }),
    createPlace({ placeId: "b", name: "Café Árbol", category: "Cafetería", distanceMeters: 120, openingStatus: "closed", reviewSummary: { reviewCount: 3, averageRating: 4.5 } }),
    createPlace({ placeId: "c", name: "Museo Canario", category: "Museo", distanceMeters: 300, wheelchair: "no", reviewSummary: { reviewCount: 8, averageRating: 4.5 } }),
    createPlace({ placeId: "d", name: "Biblioteca", category: null, distanceMeters: 400, reviewSummary: { reviewCount: 2, averageRating: 2 } }),
  ];

  function ids(result: readonly NearbyPlace[]): string[] {
    return result.map((place: NearbyPlace): string => place.placeId);
  }

  it("keeps the distance order without filters", (): void => {
    expect(ids(applyPlaceListFilters(places, defaultPlaceListFilters))).toEqual(["a", "b", "c", "d"]);
  });

  it("matches the name and kind ignoring case and accents", (): void => {
    expect(ids(applyPlaceListFilters(places, filters({ text: "ARBOL" })))).toEqual(["b"]);
    expect(ids(applyPlaceListFilters(places, filters({ text: "  museo " })))).toEqual(["c"]);
    expect(ids(applyPlaceListFilters(places, filters({ text: "cafeteria" })))).toEqual(["b"]);
  });

  it("keeps accessible places by map data or community rating", (): void => {
    expect(ids(applyPlaceListFilters(places, filters({ accessibleOnly: true })))).toEqual(["a", "b", "c"]);
  });

  it("keeps only open places", (): void => {
    expect(ids(applyPlaceListFilters(places, filters({ openOnly: true })))).toEqual(["a"]);
  });

  it("sorts by rating, then number of reviews, then distance; unrated last", (): void => {
    expect(ids(applyPlaceListFilters(places, filters({ sort: "rating" })))).toEqual(["c", "b", "d", "a"]);
  });

  it("does not mutate the input when sorting", (): void => {
    applyPlaceListFilters(places, filters({ sort: "rating" }));
    expect(ids(places)).toEqual(["a", "b", "c", "d"]);
  });

  it("knows when any filter is active", (): void => {
    expect(hasActivePlaceListFilters(defaultPlaceListFilters)).toBe(false);
    expect(hasActivePlaceListFilters(filters({ text: "   " }))).toBe(false);
    expect(hasActivePlaceListFilters(filters({ sort: "rating" }))).toBe(false);
    expect(hasActivePlaceListFilters(filters({ text: "x" }))).toBe(true);
    expect(hasActivePlaceListFilters(filters({ openOnly: true }))).toBe(true);
  });
});

describe("isPlaceCategoryGroup", (): void => {
  it("accepts only the known groups", (): void => {
    expect(isPlaceCategoryGroup("health")).toBe(true);
    expect(isPlaceCategoryGroup("casino")).toBe(false);
  });
});

describe("place details text", (): void => {
  it("describes the entrance and toilets with a tone per answer", (): void => {
    expect(describeEntrance("yes")).toEqual({ text: "Entrada accesible en silla de ruedas", tone: "brand" });
    expect(describeEntrance("no").tone).toBe("danger");
    expect(describeToilets("limited")).toEqual({ text: "Aseo parcialmente adaptado", tone: "warning" });
    expect(describeToilets("unknown").tone).toBe("neutral");
  });

  it("joins opening intervals or says it is closed", (): void => {
    expect(describeIntervals([])).toBe("Cerrado");
    expect(describeIntervals([{ opens: "09:00", closes: "14:00" }, { opens: "17:00", closes: "20:00" }])).toBe(
      "09:00–14:00, 17:00–20:00",
    );
  });

  it("names today, tomorrow and later days by their weekday", (): void => {
    expect(describeDay({ date: "2026-12-14", intervals: [] }, 0)).toBe("Hoy");
    expect(describeDay({ date: "2026-12-15", intervals: [] }, 1)).toBe("Mañana");
    expect(describeDay({ date: "2026-12-16", intervals: [] }, 2)).toBe("Miércoles");
  });

  describe("describeOpeningStatus", (): void => {
    const week = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"]
      .map((date: string) => ({ date, intervals: [] }));

    function schedule(overrides: Partial<OpeningSchedule>): OpeningSchedule {
      return { raw: "Mo-Fr 09:00-14:00", isInterpreted: true, status: "open", nextChange: null, days: week, ...overrides };
    }

    it("admits when the schedule could not be read", (): void => {
      expect(describeOpeningStatus(schedule({ isInterpreted: false }))).toEqual({ label: "Horario sin confirmar", tone: "neutral" });
      expect(describeOpeningStatus(schedule({ status: "unknown" })).label).toBe("Horario sin confirmar");
    });

    it("says when an open place closes", (): void => {
      expect(describeOpeningStatus(schedule({ nextChange: { daysFromToday: 0, at: "14:00" } }))).toEqual({
        label: "Abierto ahora",
        detail: "Cierra a las 14:00",
        tone: "brand",
      });
    });

    it("says when a closed place opens, tomorrow or on a later weekday", (): void => {
      expect(describeOpeningStatus(schedule({ status: "closed", nextChange: { daysFromToday: 1, at: "09:00" } }))).toEqual({
        label: "Cerrado ahora",
        detail: "Abre mañana a las 09:00",
        tone: "warning",
      });
      expect(describeOpeningStatus(schedule({ status: "closed", nextChange: { daysFromToday: 2, at: "10:00" } })).detail).toBe(
        "Abre el miércoles a las 10:00",
      );
    });

    it("omits the detail when the next change is unknown", (): void => {
      expect(describeOpeningStatus(schedule({ status: "closed" }))).toEqual({ label: "Cerrado ahora", tone: "warning" });
    });
  });
});
