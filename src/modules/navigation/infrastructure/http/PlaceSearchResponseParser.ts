import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";
import { PlaceSearchResultResponse } from "./contracts/PlaceSearchResponse";

type UnknownRecord = Record<string, unknown>;

const placeIdPattern = /^(node|way|relation)-\d{1,15}$/;

export class PlaceSearchResponseParser {
  public parse(responseBody: unknown): MapLocation[] {
    if (!this.isRecord(responseBody) || !Array.isArray(responseBody.places)) {
      throw new TypeError("The place search API returned an invalid response.");
    }

    return responseBody.places.map(
      (place: unknown): MapLocation => this.parsePlace(place),
    );
  }

  private parsePlace(value: unknown): MapLocation {
    if (!this.isPlaceSearchResultResponse(value)) {
      throw new TypeError("The place search API returned an invalid place.");
    }

    return new MapLocation({
      id: value.id,
      label: value.label,
      address: value.address,
      coordinate: new GeoCoordinate(value.latitude, value.longitude),
      source: "search",
      ...(typeof value.placeId === "string" && placeIdPattern.test(value.placeId)
        ? { placeId: value.placeId }
        : {}),
    });
  }

  private isPlaceSearchResultResponse(
    value: unknown,
  ): value is PlaceSearchResultResponse {
    return (
      this.isRecord(value) &&
      typeof value.id === "string" &&
      typeof value.label === "string" &&
      typeof value.address === "string" &&
      typeof value.latitude === "number" &&
      typeof value.longitude === "number"
    );
  }

  private isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null;
  }
}
