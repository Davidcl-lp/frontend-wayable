export interface PlaceSearchResultResponse {
  readonly id: string;
  readonly label: string;
  readonly address: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly placeId?: string;
}

export interface PlaceSearchSuccessResponse {
  readonly places: readonly PlaceSearchResultResponse[];
}

export interface PlaceSearchErrorResponse {
  readonly error: string;
}

export type PlaceSearchApiResponse =
  | PlaceSearchSuccessResponse
  | PlaceSearchErrorResponse;
