import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { RouteAccessibilitySummary } from "@/modules/navigation/domain/models/RoutePath";

export const baseLatitude = 28.1;
export const baseLongitude = -15.43;
export const degreesPerMeterOfLatitude = 1 / 111_195;

export function pointAt(metersNorth: number, metersEast: number = 0): GeoCoordinate {
  const degreesPerMeterOfLongitude = degreesPerMeterOfLatitude / Math.cos((baseLatitude * Math.PI) / 180);
  return new GeoCoordinate(
    baseLatitude + metersNorth * degreesPerMeterOfLatitude,
    baseLongitude + metersEast * degreesPerMeterOfLongitude,
  );
}

export const defaultAccessibility: RouteAccessibilitySummary = {
  profile: "wheelchair",
  dataCoverage: 0.8,
  warningCodes: [],
};
