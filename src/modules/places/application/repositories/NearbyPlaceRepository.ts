import { NearbyPlace, NearbyPlacesQuery } from "../../domain/models/NearbyPlace";

export interface NearbyPlaceRepository {
  findNearby(query: NearbyPlacesQuery, signal?: AbortSignal): Promise<NearbyPlace[]>;
}

export class NearbyPlacesRequestError extends Error {
  public constructor(public readonly status: number) {
    super(`Nearby places request failed with status ${status}.`);
    this.name = "NearbyPlacesRequestError";
  }
}
