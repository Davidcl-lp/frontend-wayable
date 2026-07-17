import { describe, expect, it } from "vitest";
import { RoutePath } from "@/modules/navigation/domain/models/RoutePath";
import { pointAt } from "../support/fixtures";

describe("RoutePath", (): void => {
  it("clamps a negative distance to zero", (): void => {
    const route = new RoutePath({ coordinates: [], distanceMeters: -5 });
    expect(route.distanceMeters).toBe(0);
  });

  it("reports whether it is empty and exposes its tuples", (): void => {
    expect(new RoutePath({ coordinates: [], distanceMeters: 0 }).isEmpty).toBe(true);
    const route = new RoutePath({ coordinates: [pointAt(0), pointAt(100)], distanceMeters: 100 });
    expect(route.isEmpty).toBe(false);
    expect(route.toTuples()).toEqual([pointAt(0).toTuple(), pointAt(100).toTuple()]);
  });
});
