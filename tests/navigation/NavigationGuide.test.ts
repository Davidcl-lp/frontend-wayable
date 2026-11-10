import { describe, expect, it } from "vitest";
import {
  GuidanceEvent,
  NavigationGuide,
  normalizeAngle,
  toClockHour,
} from "@/modules/navigation/domain/services/NavigationGuide";
import { RoutePath } from "@/modules/navigation/domain/models/RoutePath";
import { createManeuver, createStraightRoute, pointAt } from "../support/fixtures";

function kinds(events: readonly GuidanceEvent[]): string[] {
  return events.map((event: GuidanceEvent): string => event.kind);
}

function routeWithTurn(): RoutePath {
  return createStraightRoute(300, {
    stepMeters: 10,
    maneuvers: [
      createManeuver({ type: "depart", direction: "straight", distanceFromStartMeters: 0 }),
      createManeuver({ type: "turn", direction: "right", distanceFromStartMeters: 150, streetName: "Calle Mayor" }),
      createManeuver({ type: "arrive", direction: "straight", distanceFromStartMeters: 300 }),
    ],
  });
}

describe("toClockHour", (): void => {
  it.each([
    [0, 12],
    [90, 3],
    [180, 6],
    [-90, 9],
    [270, 9],
    [359, 12],
    [15, 1],
    [-30, 11],
    [720, 12],
  ])("maps %s° to %s o'clock", (angle: number, hour: number): void => {
    expect(toClockHour(angle)).toBe(hour);
  });
});

describe("normalizeAngle", (): void => {
  it.each([
    [0, 0],
    [180, 180],
    [190, -170],
    [-190, 170],
    [360, 0],
    [-540, 180],
  ])("maps %s° to %s°", (angle: number, expected: number): void => {
    expect(normalizeAngle(angle)).toBe(expected);
  });
});

describe("NavigationGuide", (): void => {
  it("announces the start once, with the direction relative to the compass", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    const first = guide.update(pointAt(0), 180);
    expect(first.events[0]).toMatchObject({ kind: "start", clockHour: 6 });
    expect(kinds(guide.update(pointAt(0), 180).events)).not.toContain("start");
  });

  it("gives no clock hour at the start when the heading is unknown", (): void => {
    const update = new NavigationGuide(routeWithTurn()).update(pointAt(0), null);
    expect(update.events[0]).toMatchObject({ kind: "start", clockHour: null });
    expect(update.state.routeClockHour).toBeNull();
  });

  it("does not announce the start after a reroute", (): void => {
    const guide = new NavigationGuide(routeWithTurn(), { announceStart: false });
    expect(kinds(guide.update(pointAt(0), 0).events)).not.toContain("start");
  });

  it("confirms once the person turns on the spot to face the route", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    guide.update(pointAt(0), 180);
    expect(kinds(guide.update(pointAt(0), 10).events)).toEqual(["aligned"]);
    expect(kinds(guide.update(pointAt(0), 5).events)).toEqual([]);
  });

  it("announces a maneuver in advance and again when it is due, never twice", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    guide.update(pointAt(0), null);

    const upcoming = guide.update(pointAt(115), null);
    expect(upcoming.events).toHaveLength(1);
    expect(upcoming.events[0]).toMatchObject({ kind: "upcoming" });
    expect(upcoming.state.distanceToNextManeuverMeters).toBeCloseTo(35, 0);

    expect(kinds(guide.update(pointAt(120), null).events)).toEqual([]);
    expect(kinds(guide.update(pointAt(140), null).events)).toEqual(["now"]);
    expect(kinds(guide.update(pointAt(145), null).events)).toEqual([]);
  });

  it("skips the advance warning when the maneuver is already close", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    guide.update(pointAt(0), null);
    expect(kinds(guide.update(pointAt(145), null).events)).toEqual(["now"]);
  });

  it("uses the walking direction instead of the compass while moving", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    guide.update(pointAt(0), null);
    const update = guide.update(pointAt(20), 90);
    expect(update.state.headingDegrees).toBeCloseTo(0, 0);
    expect(update.state.routeClockHour).toBe(12);
  });

  it("needs two readings off the route before asking for a new route", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    guide.update(pointAt(0), null);

    const firstReading = guide.update(pointAt(100, 50), null);
    expect(firstReading.needsReroute).toBe(false);
    expect(firstReading.state.isOffRoute).toBe(false);

    const secondReading = guide.update(pointAt(100, 50), null);
    expect(secondReading.needsReroute).toBe(true);
    expect(secondReading.state.isOffRoute).toBe(true);
    expect(secondReading.events[0]).toMatchObject({ kind: "off_route" });

    expect(guide.update(pointAt(100, 50), null).needsReroute).toBe(false);
  });

  it("ignores a single GPS jump away from the route", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    guide.update(pointAt(0), null);
    guide.update(pointAt(50, 45), null);
    const back = guide.update(pointAt(55), null);
    expect(back.state.isOffRoute).toBe(false);
    expect(guide.update(pointAt(60, 45), null).needsReroute).toBe(false);
  });

  it("points back towards the route line while off it", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    guide.update(pointAt(0), null);
    guide.update(pointAt(100, 50), null);
    const offRoute = guide.update(pointAt(100, 50), 0);
    expect(offRoute.events[0]).toMatchObject({ kind: "off_route", clockHour: 9 });
  });

  it("announces the return to the route only below the smaller threshold", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    guide.update(pointAt(0), null);
    guide.update(pointAt(100, 50), null);
    guide.update(pointAt(100, 50), null);

    expect(kinds(guide.update(pointAt(100, 25), null).events)).toEqual([]);
    const back = guide.update(pointAt(100, 5), null);
    expect(kinds(back.events)).toContain("back_on_route");
    expect(back.state.isOffRoute).toBe(false);
  });

  it("does not announce maneuvers while off the route", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    guide.update(pointAt(0), null);
    guide.update(pointAt(145, 50), null);
    const offRoute = guide.update(pointAt(145, 50), null);
    expect(kinds(offRoute.events)).toEqual(["off_route"]);
  });

  it("reports distance milestones only when no maneuver is close", (): void => {
    const guide = new NavigationGuide(createStraightRoute(1_000, { stepMeters: 50 }));
    expect(kinds(guide.update(pointAt(0), null).events)).toEqual(["start"]);
    expect(kinds(guide.update(pointAt(50), null).events)).toEqual([]);

    const milestone = guide.update(pointAt(101), null);
    expect(milestone.events).toEqual([{ kind: "progress", remainingMeters: 900 }]);
    expect(kinds(guide.update(pointAt(150), null).events)).toEqual([]);
  });

  it("stays silent about progress in the last 50 m", (): void => {
    const guide = new NavigationGuide(createStraightRoute(200, { stepMeters: 10 }));
    guide.update(pointAt(0), null);
    guide.update(pointAt(120), null);
    expect(kinds(guide.update(pointAt(170), null).events)).toEqual([]);
  });

  it("returns an empty state for a route without coordinates", (): void => {
    const guide = new NavigationGuide(new RoutePath({
      coordinates: [],
      distanceMeters: 0,
      estimatedDurationSeconds: 0,
      accessibility: { profiles: ["wheelchair"], dataCoverage: 0, warningCodes: [], communityObstacleIds: [] },
    }));
    const update = guide.update(pointAt(0), 45);
    expect(update.events).toEqual([]);
    expect(update.state.nextManeuver).toBeNull();
    expect(update.state.headingDegrees).toBe(45);
  });

  it("exposes the remaining distance and the next maneuver", (): void => {
    const guide = new NavigationGuide(routeWithTurn());
    const update = guide.update(pointAt(30), null);
    expect(update.state.remainingMeters).toBeCloseTo(270, 0);
    expect(update.state.nextManeuver?.type).toBe("turn");
    expect(update.state.distanceToNextManeuverMeters).toBeCloseTo(120, 0);
  });
});
