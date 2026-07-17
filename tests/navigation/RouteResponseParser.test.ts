import { describe, expect, it } from "vitest";
import { RouteResponseParser } from "@/modules/navigation/infrastructure/http/RouteResponseParser";

describe("RouteResponseParser", (): void => {
  const parser = new RouteResponseParser();

  it("builds the route from the API response", (): void => {
    const route = parser.parse({ coordinates: [[28.1, -15.43], [28.101, -15.431]], distanceMeters: 140 });
    expect(route.distanceMeters).toBe(140);
    expect(route.toTuples()).toEqual([[28.1, -15.43], [28.101, -15.431]]);
  });

  it.each([
    [null],
    [{ coordinates: "x", distanceMeters: 1 }],
    [{ coordinates: [], distanceMeters: -1 }],
    [{ coordinates: [], distanceMeters: "1" }],
  ])("rejects the invalid response %j", (body: unknown): void => {
    expect((): unknown => parser.parse(body)).toThrow(TypeError);
  });

  it("rejects malformed coordinates", (): void => {
    expect((): unknown => parser.parse({ coordinates: [[28.1]], distanceMeters: 1 })).toThrow(TypeError);
  });
});
