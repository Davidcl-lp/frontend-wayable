import { PlaceSearchRepository } from "../../application/repositories/PlaceSearchRepository";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";
import { PhotonResponseParser } from "./PhotonResponseParser";

export class PhotonPlaceSearchRepository implements PlaceSearchRepository {
  public constructor(
    private readonly endpoint: string,
    private readonly responseParser: PhotonResponseParser,
  ) {}

  public async search(
    query: string,
    signal?: AbortSignal,
    near?: GeoCoordinate,
  ): Promise<MapLocation[]> {
    const requestUrl = new URL(this.endpoint);
    const parameters = new URLSearchParams({
      q: query,
      limit: near === undefined ? "6" : "15",
      bbox: "-15.85,27.75,-15.30,28.20",
    });
    if (near !== undefined) {
      parameters.set("lat", near.latitude.toFixed(5));
      parameters.set("lon", near.longitude.toFixed(5));
      parameters.set("zoom", "16");
      parameters.set("location_bias_scale", "0.1");
    }
    requestUrl.search = parameters.toString();
    const response = await fetch(requestUrl, {
      ...(signal === undefined ? {} : { signal }),
      headers: {
        Accept: "application/json",
        "Accept-Language": "es",
        "User-Agent": "Wayable/0.1",
      },
    });

    if (!response.ok) {
      throw new Error("No se pudo completar la búsqueda de lugares.");
    }

    const responseBody: unknown = await response.json();
    return this.responseParser.parse(responseBody);
  }

  public async reverse(coordinate: GeoCoordinate, signal?: AbortSignal): Promise<MapLocation | null> {
    const requestUrl = new URL("../reverse", this.endpoint.endsWith("/") ? this.endpoint : `${this.endpoint}/`);
    requestUrl.search = new URLSearchParams({
      lat: coordinate.latitude.toFixed(6),
      lon: coordinate.longitude.toFixed(6),
      limit: "1",
    }).toString();
    const response = await fetch(requestUrl, {
      ...(signal === undefined ? {} : { signal }),
      headers: { Accept: "application/json", "Accept-Language": "es", "User-Agent": "Wayable/0.1" },
    });
    if (!response.ok) throw new Error("No se pudo consultar la dirección.");
    return this.responseParser.parse(await response.json())[0] ?? null;
  }
}
