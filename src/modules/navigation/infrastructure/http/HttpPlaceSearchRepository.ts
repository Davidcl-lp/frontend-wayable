import { PlaceSearchRepository } from "../../application/repositories/PlaceSearchRepository";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";
import { PlaceSearchResponseParser } from "./PlaceSearchResponseParser";

type UnknownRecord = Record<string, unknown>;

export class HttpPlaceSearchRepository implements PlaceSearchRepository {
  public constructor(
    private readonly endpoint: string,
    private readonly responseParser: PlaceSearchResponseParser,
  ) {}

  public async search(
    query: string,
    signal?: AbortSignal,
    near?: GeoCoordinate,
  ): Promise<MapLocation[]> {
    const queryParameters = new URLSearchParams({ query });
    if (near !== undefined) {
      queryParameters.set("lat", near.latitude.toFixed(5));
      queryParameters.set("lon", near.longitude.toFixed(5));
    }
    const response = await fetch(`${this.endpoint}?${queryParameters}`, {
      ...(signal === undefined ? {} : { signal }),
      headers: { Accept: "application/json" },
    });
    const responseBody: unknown = await response.json();

    if (!response.ok) {
      throw new Error(this.readErrorMessage(responseBody));
    }

    return this.responseParser.parse(responseBody);
  }

  public async reverse(coordinate: GeoCoordinate, signal?: AbortSignal): Promise<MapLocation | null> {
    const queryParameters = new URLSearchParams({
      lat: coordinate.latitude.toFixed(6),
      lon: coordinate.longitude.toFixed(6),
    });
    const response = await fetch(`${this.endpoint}/reverse?${queryParameters}`, {
      ...(signal === undefined ? {} : { signal }),
      headers: { Accept: "application/json" },
    });
    const responseBody: unknown = await response.json();
    if (!response.ok) throw new Error(this.readErrorMessage(responseBody));
    return this.responseParser.parse(responseBody)[0] ?? null;
  }

  private readErrorMessage(responseBody: unknown): string {
    if (
      this.isRecord(responseBody) &&
      typeof responseBody.error === "string"
    ) {
      return responseBody.error;
    }

    return "No se pudo completar la búsqueda de lugares.";
  }

  private isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null;
  }
}
