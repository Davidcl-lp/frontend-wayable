import { MapLocation } from "../../domain/models/MapLocation";
import { GeolocationRepository } from "../repositories/GeolocationRepository";

export class GetCurrentLocationService {
  public constructor(
    private readonly geolocationRepository: GeolocationRepository,
  ) {}

  public async execute(): Promise<MapLocation> {
    const coordinate = await this.geolocationRepository.getCurrentCoordinate();
    return MapLocation.fromCurrentPosition(coordinate);
  }
}
