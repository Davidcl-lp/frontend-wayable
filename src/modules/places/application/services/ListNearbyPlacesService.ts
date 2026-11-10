import { NearbyPlace, NearbyPlacesQuery } from "../../domain/models/NearbyPlace";
import { NearbyPlaceRepository } from "../repositories/NearbyPlaceRepository";

export class ListNearbyPlacesService {
  public constructor(private readonly repository: NearbyPlaceRepository) {}

  public execute(query: NearbyPlacesQuery, signal?: AbortSignal): Promise<NearbyPlace[]> {
    return this.repository.findNearby(query, signal);
  }
}
