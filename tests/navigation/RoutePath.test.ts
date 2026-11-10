import { describe, expect, it } from "vitest";
import { ARRIVAL_RADIUS_METERS, RoutePath } from "@/modules/navigation/domain/models/RoutePath";
import { createStraightRoute, defaultAccessibility, pointAt } from "../support/fixtures";

describe("RoutePath", (): void => {
  it("clamps negative distance and duration to zero", (): void => {
    const route = new RoutePath({
      coordinates: [pointAt(0), pointAt(10)],
      distanceMeters: -5,
      estimatedDurationSeconds: -1,
      accessibility: defaultAccessibility,
    });
    expect(route.distanceMeters).toBe(0);
    expect(route.estimatedDurationSeconds).toBe(0);
  });

  it("defaults to no maneuvers and no coverage", (): void => {
    const route = createStraightRoute(50);
    expect(route.maneuvers).toEqual([]);
    expect(route.segmentCoverage).toEqual([]);
    expect(route.coverageRuns()).toEqual([]);
  });

  it("discards coverage that does not have one value per segment", (): void => {
    const route = createStraightRoute(30, { stepMeters: 10, segmentCoverage: [1, 1] });
    expect(route.segmentCoverage).toEqual([]);
  });

  it("groups consecutive segments of the same data quality without gaps", (): void => {
    const route = createStraightRoute(40, { stepMeters: 10, segmentCoverage: [1, 0.9, 0.2, 0.6] });
    const runs = route.coverageRuns();
    expect(runs.map((run): boolean => run.hasData)).toEqual([true, false, true]);
    expect(runs.map((run): number => run.coordinates.length)).toEqual([3, 2, 2]);
    expect(runs[1]?.coordinates[0]).toEqual(runs[0]?.coordinates[2]);
    expect(runs[2]?.coordinates[0]).toEqual(runs[1]?.coordinates[1]);
  });

  it("uses the threshold given to decide what counts as known data", (): void => {
    const route = createStraightRoute(20, { stepMeters: 10, segmentCoverage: [0.3, 0.7] });
    expect(route.coverageRuns(0.2).map((run): boolean => run.hasData)).toEqual([true]);
    expect(route.coverageRuns(0.8).map((run): boolean => run.hasData)).toEqual([false]);
  });

  it("measures the length of the line through its vertices", (): void => {
    expect(createStraightRoute(120, { stepMeters: 10 }).lineLengthMeters).toBeCloseTo(120, 0);
    expect(new RoutePath({
      coordinates: [],
      distanceMeters: 0,
      estimatedDurationSeconds: 0,
      accessibility: defaultAccessibility,
    }).lineLengthMeters).toBe(0);
  });

  it("reports whether it is empty and exposes its tuples", (): void => {
    const route = createStraightRoute(10);
    expect(route.isEmpty).toBe(false);
    expect(route.toTuples()).toEqual([pointAt(0).toTuple(), pointAt(10).toTuple()]);
  });

  describe("locate", (): void => {
    it("returns null on a route without coordinates", (): void => {
      const route = new RoutePath({
        coordinates: [],
        distanceMeters: 0,
        estimatedDurationSeconds: 0,
        accessibility: defaultAccessibility,
      });
      expect(route.locate(pointAt(0))).toBeNull();
    });

    it("handles a route of a single point", (): void => {
      const route = new RoutePath({
        coordinates: [pointAt(0)],
        distanceMeters: 0,
        estimatedDurationSeconds: 0,
        accessibility: defaultAccessibility,
      });
      const located = route.locate(pointAt(20));
      expect(located?.distanceFromRouteMeters).toBeCloseTo(20, 0);
      expect(located?.remainingMeters).toBe(0);
    });

    it("projects onto the middle of a long straight segment", (): void => {
      const route = createStraightRoute(200);
      const located = route.locate(pointAt(80, 10));
      expect(located?.distanceFromRouteMeters).toBeCloseTo(10, 0);
      expect(located?.distanceAlongMeters).toBeCloseTo(80, 0);
      expect(located?.remainingMeters).toBeCloseTo(120, 0);
      expect(located?.routeBearingDegrees).toBeCloseTo(0, 0);
    });

    it("clamps positions before the start to the first vertex", (): void => {
      const located = createStraightRoute(100).locate(pointAt(-30));
      expect(located?.distanceAlongMeters).toBe(0);
      expect(located?.distanceFromRouteMeters).toBeCloseTo(30, 0);
    });

    it("never reports negative remaining distance past the end", (): void => {
      const located = createStraightRoute(100).locate(pointAt(150));
      expect(located?.remainingMeters).toBe(0);
    });

    it("chooses the closest segment of an L-shaped route", (): void => {
      const route = new RoutePath({
        coordinates: [pointAt(0), pointAt(100), pointAt(100, 100)],
        distanceMeters: 200,
        estimatedDurationSeconds: 180,
        accessibility: defaultAccessibility,
      });
      const located = route.locate(pointAt(95, 60));
      expect(located?.distanceFromRouteMeters).toBeCloseTo(5, 0);
      expect(located?.distanceAlongMeters).toBeCloseTo(160, 0);
      expect(located?.routeBearingDegrees).toBeCloseTo(90, 0);
    });
  });

  it("measures the remaining distance from the closest vertex", (): void => {
    const route = createStraightRoute(100, { stepMeters: 10 });
    expect(route.distanceRemainingFrom(pointAt(30))).toBeCloseTo(70, 0);
    expect(route.distanceRemainingFrom(pointAt(30, 5))).toBeCloseTo(75, 0);
  });

  describe("isArrivalAt", (): void => {
    const route = createStraightRoute(100);

    it("is true near the chosen destination", (): void => {
      expect(route.isArrivalAt(pointAt(500), pointAt(510))).toBe(true);
    });

    it("is true near the end of the route when the destination is off the network", (): void => {
      expect(route.isArrivalAt(pointAt(90), pointAt(100, 60))).toBe(true);
    });

    it("is false while still walking", (): void => {
      expect(route.isArrivalAt(pointAt(50), pointAt(100))).toBe(false);
    });

    it("uses a 25 m radius by default and accepts another one", (): void => {
      expect(ARRIVAL_RADIUS_METERS).toBe(25);
      expect(route.isArrivalAt(pointAt(70), pointAt(100))).toBe(false);
      expect(route.isArrivalAt(pointAt(70), pointAt(100), 40)).toBe(true);
    });
  });
});
