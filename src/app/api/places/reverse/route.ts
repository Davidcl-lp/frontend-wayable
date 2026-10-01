import { NextRequest, NextResponse } from "next/server";
import { serverEnvironment } from "@/modules/navigation/config/serverEnvironment";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import {
  PlaceSearchApiResponse,
  PlaceSearchErrorResponse,
  PlaceSearchSuccessResponse,
} from "@/modules/navigation/infrastructure/http/contracts/PlaceSearchResponse";
import { PhotonPlaceSearchRepository } from "@/modules/navigation/infrastructure/photon/PhotonPlaceSearchRepository";
import { PhotonResponseParser } from "@/modules/navigation/infrastructure/photon/PhotonResponseParser";

const placeSearchRepository = new PhotonPlaceSearchRepository(serverEnvironment.photonApiUrl, new PhotonResponseParser());

export async function GET(request: NextRequest): Promise<NextResponse<PlaceSearchApiResponse>> {
  const latitude = Number(request.nextUrl.searchParams.get("lat"));
  const longitude = Number(request.nextUrl.searchParams.get("lon"));
  if (
    !request.nextUrl.searchParams.has("lat") ||
    !request.nextUrl.searchParams.has("lon") ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  ) {
    const errorResponse: PlaceSearchErrorResponse = { error: "Indica una latitud y una longitud válidas." };
    return NextResponse.json(errorResponse, { status: 400 });
  }

  try {
    const location = await placeSearchRepository.reverse(new GeoCoordinate(latitude, longitude), request.signal);
    const successResponse: PlaceSearchSuccessResponse = {
      places:
        location === null
          ? []
          : [
              {
                id: location.id,
                label: location.label,
                address: location.address,
                latitude: location.coordinate.latitude,
                longitude: location.coordinate.longitude,
                ...(location.placeId === undefined ? {} : { placeId: location.placeId }),
              },
            ],
    };
    return NextResponse.json(successResponse);
  } catch {
    const errorResponse: PlaceSearchErrorResponse = { error: "No se pudo consultar la dirección." };
    return NextResponse.json(errorResponse, { status: 502 });
  }
}
