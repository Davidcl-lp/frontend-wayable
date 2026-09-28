import { GeoCoordinate } from "./GeoCoordinate";

export type ManeuverType = "depart" | "continue" | "turn" | "cross" | "steps" | "arrive";

export type TurnDirection =
  | "straight"
  | "slight_left"
  | "left"
  | "sharp_left"
  | "slight_right"
  | "right"
  | "sharp_right"
  | "u_turn";

export interface ManeuverCrossing {
  readonly hasSignals: boolean | null;
  readonly hasSoundSignal: boolean | null;
  readonly hasTactilePaving: boolean | null;
}

export interface RouteManeuver {
  readonly type: ManeuverType;
  readonly direction: TurnDirection;
  readonly coordinate: GeoCoordinate;
  readonly bearingDegrees: number;
  readonly distanceFromStartMeters: number;
  readonly distanceToNextMeters: number;
  readonly pathType: string;
  readonly streetName: string | null;
  readonly crossing: ManeuverCrossing | null;
  readonly stepCount: number | null;
}
