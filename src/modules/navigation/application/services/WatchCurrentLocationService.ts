import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { GeolocationRepository } from "../repositories/GeolocationRepository";

export interface WatchCurrentLocationRequest {
  onCoordinateChange(coordinate: GeoCoordinate): void;
  onError(error: Error): void;
}

export class WatchCurrentLocationService {
  public constructor(
    private readonly geolocationRepository: GeolocationRepository,
  ) {}

  public execute(request: WatchCurrentLocationRequest): () => void {
    return this.geolocationRepository.watchCoordinate(
      request.onCoordinateChange,
      request.onError,
    );
  }
}
