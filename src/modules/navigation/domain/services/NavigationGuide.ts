import { GeoCoordinate } from "../models/GeoCoordinate";
import { RouteManeuver } from "../models/RouteManeuver";
import { RoutePath } from "../models/RoutePath";

export const OFF_ROUTE_DISTANCE_METERS = 30;
export const BACK_ON_ROUTE_DISTANCE_METERS = 18;
const offRouteConfirmations = 2;
const upcomingManeuverMeters = 40;
const imminentManeuverMeters = 12;
const minimumMovementForCourseMeters = 4;
const alignmentToleranceDegrees = 25;

export type GuidanceEvent =
  | { readonly kind: "start"; readonly clockHour: number | null; readonly bearingDegrees: number }
  | { readonly kind: "aligned" }
  | { readonly kind: "upcoming"; readonly maneuver: RouteManeuver; readonly distanceMeters: number }
  | { readonly kind: "now"; readonly maneuver: RouteManeuver }
  | {
      readonly kind: "off_route";
      readonly distanceMeters: number;
      readonly clockHour: number | null;
      readonly bearingDegrees: number;
    }
  | { readonly kind: "back_on_route" }
  | { readonly kind: "progress"; readonly remainingMeters: number }
  | { readonly kind: "rerouted"; readonly remainingMeters: number; readonly clockHour: number | null }
  | { readonly kind: "reroute_failed" };

export interface NavigationGuideOptions {
  readonly announceStart: boolean;
}

export interface GuidanceState {
  readonly remainingMeters: number;
  readonly distanceFromRouteMeters: number;
  readonly isOffRoute: boolean;
  readonly nextManeuver: RouteManeuver | null;
  readonly distanceToNextManeuverMeters: number | null;
  readonly routeClockHour: number | null;
  readonly headingDegrees: number | null;
}

export interface GuidanceUpdate {
  readonly state: GuidanceState;
  readonly events: readonly GuidanceEvent[];
  readonly needsReroute: boolean;
}

export class NavigationGuide {
  private previousPosition: GeoCoordinate | null = null;
  private walkingCourse: number | null = null;
  private offRouteReadings = 0;
  private isOffRoute = false;
  private hasStarted = false;
  private isAligned = false;
  private lastProgressMilestone: number | null = null;
  private readonly announcedUpcoming = new Set<number>();
  private readonly announcedNow = new Set<number>();

  public constructor(
    private readonly route: RoutePath,
    options: NavigationGuideOptions = { announceStart: true },
  ) {
    this.hasStarted = !options.announceStart;
  }

  public update(position: GeoCoordinate, compassHeading: number | null): GuidanceUpdate {
    const located = this.route.locate(position);
    const { heading, isFromCompass } = this.estimateHeading(position, compassHeading);
    const events: GuidanceEvent[] = [];
    if (located === null) {
      return { state: this.emptyState(heading), events, needsReroute: false };
    }

    const routeBearing =
      located.distanceFromRouteMeters > BACK_ON_ROUTE_DISTANCE_METERS
        ? position.bearingTo(located.closestPoint)
        : located.routeBearingDegrees;
    const routeClockHour = heading === null ? null : toClockHour(routeBearing - heading);

    if (!this.hasStarted) {
      this.hasStarted = true;
      events.push({ kind: "start", clockHour: routeClockHour, bearingDegrees: routeBearing });
    } else if (
      isFromCompass &&
      !this.isAligned &&
      heading !== null &&
      Math.abs(normalizeAngle(routeBearing - heading)) <= alignmentToleranceDegrees &&
      located.distanceAlongMeters < upcomingManeuverMeters
    ) {
      this.isAligned = true;
      events.push({ kind: "aligned" });
    }
    if (heading !== null && Math.abs(normalizeAngle(routeBearing - heading)) <= alignmentToleranceDegrees) {
      this.isAligned = true;
    }

    let needsReroute = false;
    if (located.distanceFromRouteMeters > OFF_ROUTE_DISTANCE_METERS) {
      this.offRouteReadings += 1;
      if (!this.isOffRoute && this.offRouteReadings >= offRouteConfirmations) {
        this.isOffRoute = true;
        needsReroute = true;
        events.push({
          kind: "off_route",
          distanceMeters: located.distanceFromRouteMeters,
          clockHour: routeClockHour,
          bearingDegrees: routeBearing,
        });
      }
    } else if (located.distanceFromRouteMeters <= BACK_ON_ROUTE_DISTANCE_METERS) {
      this.offRouteReadings = 0;
      if (this.isOffRoute) {
        this.isOffRoute = false;
        events.push({ kind: "back_on_route" });
      }
    }

    const next = this.findNextManeuver(located.distanceAlongMeters);
    if (!this.isOffRoute && next !== null) {
      if (next.distanceMeters <= imminentManeuverMeters && !this.announcedNow.has(next.index)) {
        this.announcedNow.add(next.index);
        this.announcedUpcoming.add(next.index);
        events.push({ kind: "now", maneuver: next.maneuver });
      } else if (next.distanceMeters <= upcomingManeuverMeters && !this.announcedUpcoming.has(next.index)) {
        this.announcedUpcoming.add(next.index);
        events.push({ kind: "upcoming", maneuver: next.maneuver, distanceMeters: next.distanceMeters });
      }
    }

    const milestone = progressMilestone(located.remainingMeters);
    if (
      !this.isOffRoute &&
      milestone !== null &&
      milestone !== this.lastProgressMilestone &&
      (next === null || next.distanceMeters > upcomingManeuverMeters * 2)
    ) {
      if (this.lastProgressMilestone !== null) events.push({ kind: "progress", remainingMeters: milestone });
      this.lastProgressMilestone = milestone;
    }

    return {
      state: {
        remainingMeters: located.remainingMeters,
        distanceFromRouteMeters: located.distanceFromRouteMeters,
        isOffRoute: this.isOffRoute,
        nextManeuver: next?.maneuver ?? null,
        distanceToNextManeuverMeters: next?.distanceMeters ?? null,
        routeClockHour,
        headingDegrees: heading,
      },
      events,
      needsReroute,
    };
  }

  private estimateHeading(
    position: GeoCoordinate,
    compassHeading: number | null,
  ): { readonly heading: number | null; readonly isFromCompass: boolean } {
    if (this.previousPosition === null) {
      this.previousPosition = position;
    } else if (this.previousPosition.distanceTo(position) >= minimumMovementForCourseMeters) {
      this.walkingCourse = this.previousPosition.bearingTo(position);
      this.previousPosition = position;
      return { heading: this.walkingCourse, isFromCompass: false };
    }
    return compassHeading === null
      ? { heading: this.walkingCourse, isFromCompass: false }
      : { heading: compassHeading, isFromCompass: true };
  }

  private findNextManeuver(
    distanceAlongMeters: number,
  ): { readonly maneuver: RouteManeuver; readonly index: number; readonly distanceMeters: number } | null {
    for (let index = 0; index < this.route.maneuvers.length; index += 1) {
      const maneuver = this.route.maneuvers[index]!;
      if (maneuver.type === "depart") continue;
      const distance = maneuver.distanceFromStartMeters - distanceAlongMeters;
      if (distance > -3) return { maneuver, index, distanceMeters: Math.max(0, distance) };
    }
    return null;
  }

  private emptyState(heading: number | null): GuidanceState {
    return {
      remainingMeters: 0,
      distanceFromRouteMeters: 0,
      isOffRoute: false,
      nextManeuver: null,
      distanceToNextManeuverMeters: null,
      routeClockHour: null,
      headingDegrees: heading,
    };
  }
}

export function toClockHour(relativeAngle: number): number {
  const hour = Math.round((((relativeAngle % 360) + 360) % 360) / 30) % 12;
  return hour === 0 ? 12 : hour;
}

export function normalizeAngle(angle: number): number {
  const wrapped = ((angle % 360) + 360) % 360;
  return wrapped > 180 ? wrapped - 360 : wrapped;
}

function progressMilestone(remainingMeters: number): number | null {
  if (remainingMeters <= 50) return null;
  const step = remainingMeters > 300 ? 100 : 50;
  return Math.ceil(remainingMeters / step) * step;
}
