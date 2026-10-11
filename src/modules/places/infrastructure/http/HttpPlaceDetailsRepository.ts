import {
  PlaceDetailsError,
  PlaceDetailsRepository,
} from "../../application/repositories/PlaceDetailsRepository";
import { PlaceDetails } from "../../domain/models/PlaceDetails";
import { PlaceDetailsResponseParser } from "./PlaceDetailsResponseParser";

export class HttpPlaceDetailsRepository implements PlaceDetailsRepository {
  public constructor(
    private readonly apiBaseUrl: string,
    private readonly parser: PlaceDetailsResponseParser,
  ) {}

  public async findById(placeId: string, signal?: AbortSignal): Promise<PlaceDetails> {
    let response: Response;
    try {
      response = await fetch(
        new URL(`/api/place-details/${encodeURIComponent(placeId)}`, this.apiBaseUrl),
        {
          headers: { Accept: "application/json" },
          ...(signal === undefined ? {} : { signal }),
        },
      );
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
      throw new PlaceDetailsError("unavailable");
    }

    if (response.status === 404 || response.status === 400) {
      throw new PlaceDetailsError("not-found");
    }
    if (!response.ok) {
      throw new PlaceDetailsError("unavailable");
    }
    return this.parser.parse(await response.json());
  }
}
