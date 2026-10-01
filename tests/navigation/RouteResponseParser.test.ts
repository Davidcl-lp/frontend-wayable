import { describe, expect, it } from "vitest";
import { RouteResponseParser } from "@/modules/navigation/infrastructure/http/RouteResponseParser";

describe("RouteResponseParser", (): void => {
  const parser = new RouteResponseParser();

  it("builds the route from the API response", (): void => {
    const route = parser.parse(body({ coordinates: [[28.1, -15.43], [28.101, -15.431]] }));
    expect(route.distanceMeters).toBe(140);
    expect(route.estimatedDurationSeconds).toBe(140);
    expect(route.accessibility).toEqual({ profile: "wheelchair", dataCoverage: 0.25, warningCodes: ["stairs"], communityObstacleIds: [] });
    expect(route.toTuples()).toEqual([[28.1, -15.43], [28.101, -15.431]]);
  });

  it.each([
    [null],
    [{ coordinates: "x", distanceMeters: 1 }],
    [body({ distanceMeters: -1 })],
    [body({ distanceMeters: "1" })],
    [body({ estimatedDurationSeconds: 1.5 })],
    [body({ accessibility: { profile: "flying", dataCoverage: 0.5, warningCodes: [] } })],
    [body({ accessibility: { profile: "wheelchair", dataCoverage: 2, warningCodes: [] } })],
    [body({ accessibility: { profile: "wheelchair", dataCoverage: 0.5, warningCodes: ["unknown"] } })],
  ])("rejects the invalid response %j", (body: unknown): void => {
    expect((): unknown => parser.parse(body)).toThrow(TypeError);
  });

  it("rejects malformed coordinates", (): void => {
    expect((): unknown => parser.parse(body({ coordinates: [[28.1]] }))).toThrow(TypeError);
  });
});

function body(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    coordinates: [],
    distanceMeters: 140,
    estimatedDurationSeconds: 140,
    accessibility: { profile: "wheelchair", dataCoverage: 0.25, warningCodes: ["stairs"], communityObstacleIds: [] },
    ...overrides,
  };
}
