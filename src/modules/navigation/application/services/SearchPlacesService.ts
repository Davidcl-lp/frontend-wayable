import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";
import { PlaceSearchRepository } from "../repositories/PlaceSearchRepository";

export class SearchPlacesService {
  public constructor(
    private readonly placeSearchRepository: PlaceSearchRepository,
  ) {}

  public async execute(
    query: string,
    signal?: AbortSignal,
    near?: GeoCoordinate,
  ): Promise<MapLocation[]> {
    const normalizedQuery = query.trim();

    if (normalizedQuery.length < 3) {
      return [];
    }

    return this.placeSearchRepository.search(normalizedQuery, signal, near);
  }
}
