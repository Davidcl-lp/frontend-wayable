import { PlaceDetails } from "../../domain/models/PlaceDetails";
import { PlaceDetailsRepository } from "../repositories/PlaceDetailsRepository";

export class GetPlaceDetailsService {
  public constructor(private readonly repository: PlaceDetailsRepository) {}

  public execute(placeId: string, signal?: AbortSignal): Promise<PlaceDetails> {
    return this.repository.findById(placeId, signal);
  }
}
