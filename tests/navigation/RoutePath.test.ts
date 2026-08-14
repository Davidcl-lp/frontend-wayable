import { describe, expect, it } from "vitest";
import { RoutePath } from "@/modules/navigation/domain/models/RoutePath";
import { defaultAccessibility, pointAt } from "../support/fixtures";

const accessibility = defaultAccessibility;

describe("RoutePath", (): void => {
  it("clamps a negative distance to zero", (): void => {
    const route = new RoutePath({ coordinates: [], distanceMeters: -5, estimatedDurationSeconds: -1, accessibility });
    expect(route.distanceMeters).toBe(0);
    expect(route.estimatedDurationSeconds).toBe(0);
  });

  it("reports whether it is empty and exposes its tuples", (): void => {
    expect(new RoutePath({ coordinates: [], distanceMeters: 0, estimatedDurationSeconds: 0, accessibility }).isEmpty).toBe(true);
    const route = new RoutePath({ coordinates: [pointAt(0), pointAt(100)], distanceMeters: 100, estimatedDurationSeconds: 100, accessibility });
    expect(route.isEmpty).toBe(false);
    expect(route.toTuples()).toEqual([pointAt(0).toTuple(), pointAt(100).toTuple()]);
  });
});
