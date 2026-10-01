import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";

export interface PlaceSearchRepository {
  search(query: string, signal?: AbortSignal, near?: GeoCoordinate): Promise<MapLocation[]>;
  reverse(coordinate: GeoCoordinate, signal?: AbortSignal): Promise<MapLocation | null>;
}
