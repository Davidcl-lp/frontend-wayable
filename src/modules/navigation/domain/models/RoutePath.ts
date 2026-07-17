import { CoordinateTuple, GeoCoordinate } from "./GeoCoordinate";

export interface RoutePathData {
  readonly coordinates: readonly GeoCoordinate[];
  readonly distanceMeters: number;
}

export class RoutePath {
  public readonly coordinates: readonly GeoCoordinate[];
  public readonly distanceMeters: number;

  public constructor(data: RoutePathData) {
    this.coordinates = data.coordinates;
    this.distanceMeters = Math.max(0, data.distanceMeters);
  }

  public get isEmpty(): boolean {
    return this.coordinates.length === 0;
  }

  public toTuples(): CoordinateTuple[] {
    return this.coordinates.map(
      (coordinate: GeoCoordinate): CoordinateTuple => coordinate.toTuple(),
    );
  }
}
