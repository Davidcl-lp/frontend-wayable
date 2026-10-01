import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { toClockHour } from "../../domain/services/NavigationGuide";
import { describeRelativeDirection } from "./navigationGuidanceText";

export function describeDestinationDirection(
  position: GeoCoordinate | null,
  destination: GeoCoordinate,
  headingDegrees: number | null,
): string | null {
  if (position === null || headingDegrees === null || position.distanceTo(destination) < 3) return null;
  return `El destino está ${describeRelativeDirection(toClockHour(position.bearingTo(destination) - headingDegrees))}.`;
}
