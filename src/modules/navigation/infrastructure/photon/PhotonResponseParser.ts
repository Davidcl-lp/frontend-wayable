import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";

type UnknownRecord = Record<string, unknown>;

export class PhotonResponseParser {
  public parse(responseBody: unknown): MapLocation[] {
    if (!this.isRecord(responseBody) || !Array.isArray(responseBody.features)) {
      throw new TypeError("Photon returned an invalid response.");
    }

    return responseBody.features.flatMap(
      (feature: unknown): MapLocation[] => {
        const location = this.parseFeature(feature);
        return location === undefined ? [] : [location];
      },
    );
  }

  private parseFeature(feature: unknown): MapLocation | undefined {
    if (
      !this.isRecord(feature) ||
      !this.isRecord(feature.geometry) ||
      !this.isRecord(feature.properties)
    ) {
      return undefined;
    }

    const coordinates = feature.geometry.coordinates;

    if (
      !Array.isArray(coordinates) ||
      coordinates.length < 2 ||
      typeof coordinates[0] !== "number" ||
      typeof coordinates[1] !== "number"
    ) {
      return undefined;
    }

    const longitude = coordinates[0];
    const latitude = coordinates[1];
    const properties = feature.properties;
    const label =
      this.readOptionalString(properties, "name") ??
      this.readOptionalString(properties, "street") ??
      this.readOptionalString(properties, "city") ??
      "Lugar sin nombre";
    const address = [
      this.readOptionalString(properties, "street"),
      this.readOptionalString(properties, "housenumber"),
      this.readOptionalString(properties, "district"),
      this.readOptionalString(properties, "city"),
      this.readOptionalString(properties, "country"),
    ]
      .filter((value: string | undefined): value is string => value !== undefined)
      .join(", ");
    const openStreetMapId = properties.osm_id;
    const placeId = this.toPlaceId(properties.osm_type, openStreetMapId);

    return new MapLocation({
      id:
        typeof openStreetMapId === "number" || typeof openStreetMapId === "string"
          ? `osm-${openStreetMapId}`
          : `photon-${latitude}-${longitude}`,
      label,
      address: address || "Dirección no disponible",
      coordinate: new GeoCoordinate(latitude, longitude),
      source: "search",
      ...(placeId === undefined ? {} : { placeId }),
    });
  }

  private toPlaceId(type: unknown, id: unknown): string | undefined {
    const elementTypes: Readonly<Record<string, string>> = { N: "node", W: "way", R: "relation" };
    const elementType = typeof type === "string" ? elementTypes[type] : undefined;
    return elementType !== undefined && typeof id === "number" && Number.isSafeInteger(id)
      ? `${elementType}-${id}`
      : undefined;
  }

  private readOptionalString(
    record: UnknownRecord,
    propertyName: string,
  ): string | undefined {
    const value = record[propertyName];
    return typeof value === "string" && value.trim().length > 0
      ? value.trim()
      : undefined;
  }

  private isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null;
  }
}
