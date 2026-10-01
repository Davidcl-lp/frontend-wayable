import { PlaceSearchRepository } from "../repositories/PlaceSearchRepository";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";

export class ReverseGeocodeService {
  public constructor(private readonly placeSearchRepository: PlaceSearchRepository) {}

  public execute(coordinate: GeoCoordinate, signal?: AbortSignal): Promise<MapLocation | null> {
    return this.placeSearchRepository.reverse(coordinate, signal);
  }
}
