import { GeoCoordinate } from "./GeoCoordinate";

export type LocationSource = "search" | "geolocation" | "map";

export interface MapLocationData {
  readonly id: string;
  readonly label: string;
  readonly address: string;
  readonly coordinate: GeoCoordinate;
  readonly source: LocationSource;
  readonly placeId?: string;
}

export class MapLocation {
  public readonly id: string;
  public readonly label: string;
  public readonly address: string;
  public readonly coordinate: GeoCoordinate;
  public readonly source: LocationSource;
  public readonly placeId?: string;

  public constructor(data: MapLocationData) {
    this.id = data.id;
    this.label = data.label;
    this.address = data.address;
    this.coordinate = data.coordinate;
    this.source = data.source;
    if (data.placeId !== undefined) this.placeId = data.placeId;
  }

  public static fromCurrentPosition(coordinate: GeoCoordinate): MapLocation {
    return new MapLocation({
      id: `current-${coordinate.latitude}-${coordinate.longitude}`,
      label: "Mi ubicación",
      address: "Posición actual del dispositivo",
      coordinate,
      source: "geolocation",
    });
  }

  public static fromMapCoordinate(coordinate: GeoCoordinate): MapLocation {
    return new MapLocation({
      id: `map-${coordinate.latitude}-${coordinate.longitude}`,
      label: "Punto en el mapa",
      address: `${coordinate.latitude.toFixed(5)}, ${coordinate.longitude.toFixed(5)}`,
      coordinate,
      source: "map",
    });
  }
}
