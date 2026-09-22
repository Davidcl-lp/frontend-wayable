import { NextRequest, NextResponse } from "next/server";
import { serverEnvironment } from "@/modules/navigation/config/serverEnvironment";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { MapLocation } from "@/modules/navigation/domain/models/MapLocation";
import {
  PlaceSearchApiResponse,
  PlaceSearchErrorResponse,
  PlaceSearchResultResponse,
  PlaceSearchSuccessResponse,
} from "@/modules/navigation/infrastructure/http/contracts/PlaceSearchResponse";
import { PhotonPlaceSearchRepository } from "@/modules/navigation/infrastructure/photon/PhotonPlaceSearchRepository";
import { PhotonResponseParser } from "@/modules/navigation/infrastructure/photon/PhotonResponseParser";

const minimumQueryLength = 3;
const placeSearchRepository = new PhotonPlaceSearchRepository(
  serverEnvironment.photonApiUrl,
  new PhotonResponseParser(),
);

export async function GET(
  request: NextRequest,
): Promise<NextResponse<PlaceSearchApiResponse>> {
  const query = request.nextUrl.searchParams.get("query")?.trim() ?? "";

  if (query.length < minimumQueryLength) {
    const errorResponse: PlaceSearchErrorResponse = {
      error: "Escribe al menos tres caracteres para buscar.",
    };
    return NextResponse.json(errorResponse, { status: 400 });
  }

  try {
    const near = readCoordinate(request.nextUrl.searchParams);
    const places = await placeSearchRepository.search(query, request.signal, near);
    const successResponse: PlaceSearchSuccessResponse = {
      places: places.map(toPlaceSearchResultResponse),
    };
    return NextResponse.json(successResponse);
  } catch {
    const errorResponse: PlaceSearchErrorResponse = {
      error: "No se pudo consultar el buscador de lugares.",
    };
    return NextResponse.json(errorResponse, { status: 502 });
  }
}

function toPlaceSearchResultResponse(
  location: MapLocation,
): PlaceSearchResultResponse {
  return {
    id: location.id,
    label: location.label,
    address: location.address,
    latitude: location.coordinate.latitude,
    longitude: location.coordinate.longitude,
    ...(location.placeId === undefined ? {} : { placeId: location.placeId }),
  };
}

function readCoordinate(parameters: URLSearchParams): GeoCoordinate | undefined {
  const latitude = Number(parameters.get("lat"));
  const longitude = Number(parameters.get("lon"));
  if (!parameters.has("lat") || !parameters.has("lon")) return undefined;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return undefined;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return undefined;
  return new GeoCoordinate(latitude, longitude);
}
