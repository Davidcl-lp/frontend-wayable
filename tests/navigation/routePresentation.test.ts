import { describe, expect, it } from "vitest";
import {
  formatDistance,
  formatDuration,
  formatWalkingDuration,
} from "@/modules/navigation/presentation/utils/formatRouteMetrics";
import { buildRouteDirections, RouteDirection } from "@/modules/navigation/presentation/utils/buildRouteDirections";
import { createRouteShareUrl, parseSharedRoute } from "@/modules/navigation/presentation/utils/routeShareLink";
import { MapLocation } from "@/modules/navigation/domain/models/MapLocation";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { RoutePath } from "@/modules/navigation/domain/models/RoutePath";
import { createLocation, createManeuver, defaultAccessibility, pointAt } from "../support/fixtures";

describe("formatRouteMetrics", (): void => {
  it.each([
    [0, "0 m"],
    [999.4, "999 m"],
    [1_000, "1,0 km"],
    [1_540, "1,5 km"],
    [12_345, "12,3 km"],
  ])("formats %s m as %s", (meters: number, text: string): void => {
    expect(formatDistance(meters)).toBe(text);
  });

  it.each([
    [0, "1 min"],
    [59, "1 min"],
    [600, "10 min"],
    [3_600, "1 h"],
    [3_900, "1 h 5 min"],
    [7_260, "2 h 1 min"],
  ])("formats %s s as %s", (seconds: number, text: string): void => {
    expect(formatDuration(seconds)).toBe(text);
  });

  it("estimates walking time at 65 m per minute, at least one minute", (): void => {
    expect(formatWalkingDuration(10)).toBe("1 min");
    expect(formatWalkingDuration(650)).toBe("10 min");
    expect(formatWalkingDuration(3_900)).toBe("1 h");
  });
});

describe("MapLocation", (): void => {
  it("creates the current position", (): void => {
    const location = MapLocation.fromCurrentPosition(new GeoCoordinate(28.1, -15.4));
    expect(location.label).toBe("Mi ubicación");
    expect(location.source).toBe("geolocation");
    expect(location.placeId).toBeUndefined();
  });

  it("creates a point chosen on the map with its coordinates as address", (): void => {
    const location = MapLocation.fromMapCoordinate(new GeoCoordinate(28.123456789, -15.4));
    expect(location.address).toBe("28.12346, -15.40000");
    expect(location.source).toBe("map");
  });
});

describe("route share links", (): void => {
  const origin = createLocation("Parque Santa Catalina", new GeoCoordinate(28.1405, -15.4310));
  const destination = createLocation("Playa de Las Canteras", new GeoCoordinate(28.1426, -15.4372));

  it("round-trips origin, destination and needs", (): void => {
    const url = createRouteShareUrl("https://gowayable.app", {
      origin,
      destination,
      profiles: ["wheelchair", "visual_impairment"],
    });
    expect(url.startsWith("https://gowayable.app/planificar?")).toBe(true);

    const shared = parseSharedRoute(new URL(url).searchParams);
    expect(shared?.origin.label).toBe("Parque Santa Catalina");
    expect(shared?.destination.coordinate.latitude).toBeCloseTo(28.1426, 6);
    expect(shared?.profiles).toEqual(["wheelchair", "visual_impairment"]);
    expect(shared?.origin.source).toBe("map");
  });

  it("rounds coordinates to six decimals in the link", (): void => {
    const url = createRouteShareUrl("", {
      origin: createLocation("A", new GeoCoordinate(28.123456789, -15.1)),
      destination,
      profiles: ["wheelchair"],
    });
    expect(new URL(url, "https://example.test").searchParams.get("origen")).toBe("28.123457,-15.100000");
  });

  it("accepts the single profile of older links", (): void => {
    const parameters = new URLSearchParams({
      origen: "28.1,-15.4",
      origenNombre: "A",
      destino: "28.2,-15.5",
      destinoNombre: "B",
      perfil: "reduced_mobility",
    });
    expect(parseSharedRoute(parameters)?.profiles).toEqual(["reduced_mobility"]);
  });

  it.each([
    ["without profiles", { perfiles: "" }],
    ["with unknown profiles only", { perfiles: "admin" }],
    ["with an out-of-range latitude", { origen: "95,-15.4" }],
    ["with text as coordinate", { destino: "abc,def" }],
    ["with a single coordinate", { origen: "28.1" }],
    ["without a destination label", { destinoNombre: "   " }],
  ])("rejects a link %s", (_case: string, override: Record<string, string>): void => {
    const parameters = new URLSearchParams({
      origen: "28.1,-15.4",
      origenNombre: "A",
      destino: "28.2,-15.5",
      destinoNombre: "B",
      perfiles: "wheelchair",
      ...override,
    });
    expect(parseSharedRoute(parameters)).toBeNull();
  });

  it("trims and truncates labels to 120 characters", (): void => {
    const parameters = new URLSearchParams({
      origen: "28.1,-15.4",
      origenNombre: `  ${"x".repeat(200)}  `,
      destino: "28.2,-15.5",
      destinoNombre: "B",
      perfiles: "wheelchair",
    });
    expect(parseSharedRoute(parameters)?.origin.label).toHaveLength(120);
  });
});

describe("buildRouteDirections", (): void => {
  const origin = createLocation("Casa");
  const destination = createLocation("Biblioteca", pointAt(300));

  function titles(directions: readonly RouteDirection[]): string[] {
    return directions.map((direction: RouteDirection): string => direction.title);
  }

  it("lists the journey stages when the API gives no maneuvers", (): void => {
    const route = new RoutePath({
      coordinates: [pointAt(0), pointAt(300)],
      distanceMeters: 1_540,
      estimatedDurationSeconds: 1_260,
      accessibility: { ...defaultAccessibility, warningCodes: ["stairs"] },
    });
    const directions = buildRouteDirections(origin, destination, route);
    expect(titles(directions)).toEqual(["1 · Sal de Casa", "2 · Continúa por la ruta", "3 · Llega a Biblioteca", "Ten en cuenta"]);
    expect(directions[1]?.description).toBe("1,5 km · 21 min aprox.");
    expect(directions[3]).toEqual({ kind: "caution", title: "Ten en cuenta", description: "La ruta puede incluir escaleras." });
  });

  it("numbers one step per maneuver and appends the cautions", (): void => {
    const route = new RoutePath({
      coordinates: [pointAt(0), pointAt(300)],
      distanceMeters: 300,
      estimatedDurationSeconds: 270,
      accessibility: { ...defaultAccessibility, warningCodes: ["narrow_path", "steep_incline"] },
      maneuvers: [
        createManeuver({ type: "depart", direction: "left", streetName: "Calle Mayor", distanceToNextMeters: 120 }),
        createManeuver({ type: "cross", direction: "straight", distanceToNextMeters: 180 }),
        createManeuver({ type: "arrive", direction: "straight" }),
      ],
    });
    const directions = buildRouteDirections(origin, destination, route);
    expect(titles(directions)).toEqual([
      "1 · Sal de Casa",
      "2 · Cruza por el paso de peatones",
      "3 · Llega a Biblioteca",
      "Ten en cuenta",
      "Ten en cuenta",
    ]);
    expect(directions[0]?.description).toBe("Sigue recto por Calle Mayor durante 120 m.");
    expect(directions[1]?.description).toBe("Después, 180 m hasta la siguiente indicación.");
    expect(directions[2]?.description).toBe(destination.address);
    expect(directions.map((direction: RouteDirection): string => direction.kind)).toEqual([
      "depart", "follow", "arrive", "caution", "caution",
    ]);
  });
});
