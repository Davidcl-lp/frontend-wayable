import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";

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
