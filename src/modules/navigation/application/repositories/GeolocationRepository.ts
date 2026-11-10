import { GeoCoordinate } from "../../domain/models/GeoCoordinate";

export interface GeolocationRepository {
  getCurrentCoordinate(): Promise<GeoCoordinate>;
  watchCoordinate(
    onCoordinateChange: (coordinate: GeoCoordinate) => void,
    onError: (error: Error) => void,
  ): () => void;
}
