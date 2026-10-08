import { describe, expect, it } from "vitest";
import { RouteResponseParser } from "@/modules/navigation/infrastructure/http/RouteResponseParser";
import { PlaceSearchResponseParser } from "@/modules/navigation/infrastructure/http/PlaceSearchResponseParser";
import { PhotonResponseParser } from "@/modules/navigation/infrastructure/photon/PhotonResponseParser";

function validRouteBody(): Record<string, unknown> {
  return {
    coordinates: [[28.1, -15.43], [28.101, -15.43], [28.102, -15.431]],
    distanceMeters: 230.5,
    estimatedDurationSeconds: 210,
    accessibility: {
      profiles: ["wheelchair", "visual_impairment"],
      dataCoverage: 0.75,
      warningCodes: ["unknown_surface", "stairs"],
      communityObstacleIds: ["obstacle-1"],
    },
    maneuvers: [
      {
        type: "depart",
        direction: "straight",
        coordinate: [28.1, -15.43],
        bearingDegrees: 0,
        distanceFromStartMeters: 0,
        distanceToNextMeters: 111,
        pathType: "sidewalk",
        streetName: "Calle Mayor",
        crossing: null,
        stepCount: null,
      },
      {
        type: "cross",
        direction: "left",
        coordinate: [28.101, -15.43],
        bearingDegrees: 270,
        distanceFromStartMeters: 111,
        distanceToNextMeters: 119,
        pathType: "crossing",
        crossing: { hasSignals: true, hasSoundSignal: "maybe", hasTactilePaving: false },
      },
    ],
    segmentCoverage: [1, 0.25],
  };
}

describe("RouteResponseParser", (): void => {
  const parser = new RouteResponseParser();

  it("builds the route with its maneuvers and coverage", (): void => {
    const route = parser.parse(validRouteBody());
    expect(route.coordinates).toHaveLength(3);
    expect(route.distanceMeters).toBe(230.5);
    expect(route.accessibility.profiles).toEqual(["wheelchair", "visual_impairment"]);
    expect(route.maneuvers).toHaveLength(2);
    expect(route.maneuvers[0]?.streetName).toBe("Calle Mayor");
    expect(route.segmentCoverage).toEqual([1, 0.25]);
  });

  it("reads unknown or missing optional maneuver fields as null", (): void => {
    const crossing = parser.parse(validRouteBody()).maneuvers[1];
    expect(crossing?.streetName).toBeNull();
    expect(crossing?.stepCount).toBeNull();
    expect(crossing?.crossing).toEqual({ hasSignals: true, hasSoundSignal: null, hasTactilePaving: false });
  });

  it("keeps the route when the maneuvers are missing or malformed", (): void => {
    const withoutManeuvers = { ...validRouteBody(), maneuvers: undefined };
    expect(parser.parse(withoutManeuvers).maneuvers).toEqual([]);

    const malformed = { ...validRouteBody(), maneuvers: [{ type: "fly", direction: "up" }] };
    const route = parser.parse(malformed);
    expect(route.maneuvers).toEqual([]);
    expect(route.coordinates).toHaveLength(3);
  });

  it("drops coverage with values outside [0, 1]", (): void => {
    expect(parser.parse({ ...validRouteBody(), segmentCoverage: [1, 1.5] }).segmentCoverage).toEqual([]);
    expect(parser.parse({ ...validRouteBody(), segmentCoverage: "high" }).segmentCoverage).toEqual([]);
  });

  it.each([
    ["is not an object", null],
    ["is an array", []],
    ["has no coordinates", { ...validRouteBody(), coordinates: undefined }],
  ])("rejects a response that %s", (_case: string, body: unknown): void => {
    expect((): unknown => parser.parse(body)).toThrow(TypeError);
  });

  it.each([
    ["a negative distance", { distanceMeters: -1 }],
    ["an infinite distance", { distanceMeters: Number.POSITIVE_INFINITY }],
    ["a fractional duration", { estimatedDurationSeconds: 1.5 }],
    ["a duration as text", { estimatedDurationSeconds: "210" }],
  ])("rejects %s", (_case: string, override: Record<string, unknown>): void => {
    expect((): unknown => parser.parse({ ...validRouteBody(), ...override })).toThrow(TypeError);
  });

  it.each([
    ["no profiles", { profiles: [] }],
    ["an unknown profile", { profiles: ["superhero"] }],
    ["coverage above one", { dataCoverage: 1.01 }],
    ["negative coverage", { dataCoverage: -0.1 }],
    ["an unknown warning", { warningCodes: ["lava"] }],
    ["non-string obstacle ids", { communityObstacleIds: [7] }],
  ])("rejects accessibility data with %s", (_case: string, override: Record<string, unknown>): void => {
    const body = validRouteBody();
    body.accessibility = { ...(body.accessibility as Record<string, unknown>), ...override };
    expect((): unknown => parser.parse(body)).toThrow("invalid accessibility data");
  });

  it.each([
    ["with three values", [28.1, -15.4, 3]],
    ["with text", ["28.1", "-15.4"]],
  ])("rejects a coordinate %s", (_case: string, coordinate: unknown): void => {
    expect((): unknown => parser.parse({ ...validRouteBody(), coordinates: [coordinate] })).toThrow("invalid coordinate");
  });

  it("rejects coordinates outside the globe", (): void => {
    expect((): unknown => parser.parse({ ...validRouteBody(), coordinates: [[95, 0]] })).toThrow(RangeError);
  });
});

describe("PlaceSearchResponseParser", (): void => {
  const parser = new PlaceSearchResponseParser();
  const place = {
    id: "result-1",
    label: "Mercado de Vegueta",
    address: "Calle Mendizábal, Las Palmas",
    latitude: 28.1,
    longitude: -15.41,
    placeId: "node-123",
  };

  it("maps every place to a search location", (): void => {
    const [location] = parser.parse({ places: [place] });
    expect(location?.label).toBe("Mercado de Vegueta");
    expect(location?.source).toBe("search");
    expect(location?.placeId).toBe("node-123");
  });

  it("drops a place id with an unexpected format", (): void => {
    expect(parser.parse({ places: [{ ...place, placeId: "node-abc" }] })[0]?.placeId).toBeUndefined();
    expect(parser.parse({ places: [{ ...place, placeId: "user-1" }] })[0]?.placeId).toBeUndefined();
  });

  it("rejects a response without a list or with an invalid place", (): void => {
    expect((): unknown => parser.parse({})).toThrow(TypeError);
    expect((): unknown => parser.parse({ places: [{ ...place, latitude: "28.1" }] })).toThrow("invalid place");
  });

  it("returns an empty list when nothing matched", (): void => {
    expect(parser.parse({ places: [] })).toEqual([]);
  });
});

describe("PhotonResponseParser", (): void => {
  const parser = new PhotonResponseParser();

  function feature(properties: Record<string, unknown>, coordinates: unknown = [-15.43, 28.1]): unknown {
    return { geometry: { coordinates }, properties };
  }

  it("reads GeoJSON longitude-latitude order and builds the address", (): void => {
    const [location] = parser.parse({
      features: [feature({
        name: "Auditorio Alfredo Kraus",
        street: "Avenida Príncipe de Asturias",
        city: "Las Palmas de Gran Canaria",
        country: "España",
        osm_type: "W",
        osm_id: 42,
      })],
    });
    expect(location?.coordinate.latitude).toBe(28.1);
    expect(location?.coordinate.longitude).toBe(-15.43);
    expect(location?.address).toBe("Avenida Príncipe de Asturias, Las Palmas de Gran Canaria, España");
    expect(location?.id).toBe("osm-42");
    expect(location?.placeId).toBe("way-42");
  });

  it("falls back to the street, the city or a generic label", (): void => {
    const labels = parser.parse({
      features: [
        feature({ street: "Calle Triana" }),
        feature({ city: "Telde", name: "   " }),
        feature({}),
      ],
    }).map((location): string => location.label);
    expect(labels).toEqual(["Calle Triana", "Telde", "Lugar sin nombre"]);
  });

  it("uses a placeholder address and a coordinate id when data is missing", (): void => {
    const [location] = parser.parse({ features: [feature({ name: "Sin datos" })] });
    expect(location?.address).toBe("Dirección no disponible");
    expect(location?.id).toBe("photon-28.1--15.43");
    expect(location?.placeId).toBeUndefined();
  });

  it("skips malformed features instead of failing", (): void => {
    const locations = parser.parse({
      features: [null, { properties: {} }, feature({ name: "x" }, [1]), feature({ name: "Válido" })],
    });
    expect(locations.map((location): string => location.label)).toEqual(["Válido"]);
  });

  it("only builds place ids for known element types and safe integers", (): void => {
    const [unknownType, unsafeId] = parser.parse({
      features: [
        feature({ name: "a", osm_type: "X", osm_id: 1 }),
        feature({ name: "b", osm_type: "N", osm_id: 2 ** 60 }),
      ],
    });
    expect(unknownType?.placeId).toBeUndefined();
    expect(unsafeId?.placeId).toBeUndefined();
  });

  it("rejects a response without features", (): void => {
    expect((): unknown => parser.parse({ type: "FeatureCollection" })).toThrow(TypeError);
  });
});
