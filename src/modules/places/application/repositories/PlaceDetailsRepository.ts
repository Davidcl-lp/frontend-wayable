import { PlaceDetails } from "../../domain/models/PlaceDetails";

export type PlaceDetailsFailure = "not-found" | "unavailable";

export class PlaceDetailsError extends Error {
  public constructor(public readonly reason: PlaceDetailsFailure) {
    super(reason === "not-found" ? "Place not found." : "Place details unavailable.");
    this.name = "PlaceDetailsError";
  }
}

export interface PlaceDetailsRepository {
  findById(placeId: string, signal?: AbortSignal): Promise<PlaceDetails>;
}
