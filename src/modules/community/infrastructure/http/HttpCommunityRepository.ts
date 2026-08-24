import { CommunityRepository } from "../../application/repositories/CommunityRepository";
import {
  CommunityProfile,
  CreatePhysicalObstacleRequest,
  GeographicBounds,
  ObstacleLocationCandidate,
  ObstacleVoteValue,
  PhysicalObstacle,
} from "../../domain/models/CommunityModels";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { CommunityResponseParser } from "./CommunityResponseParser";

export class HttpCommunityRepository implements CommunityRepository {
  public constructor(
    private readonly apiBaseUrl: string,
    private readonly parser: CommunityResponseParser,
  ) {}

  public async list(bounds: GeographicBounds): Promise<readonly PhysicalObstacle[]> {
    const url = new URL("/api/obstacles", this.apiBaseUrl);
    Object.entries(bounds).forEach(([key, value]): void => url.searchParams.set(key, String(value)));
    return this.parser.parseObstacleList(await this.request(url));
  }

  public async findLocationCandidates(coordinate: GeoCoordinate, accessToken: string): Promise<readonly ObstacleLocationCandidate[]> {
    return this.parser.parseLocationCandidates(
      await this.request(new URL("/api/obstacles/location-candidates", this.apiBaseUrl), {
        method: "POST",
        headers: this.jsonHeaders(accessToken),
        body: JSON.stringify({ latitude: coordinate.latitude, longitude: coordinate.longitude }),
      }),
    );
  }

  public async uploadEvidence(file: File, accessToken: string): Promise<{ readonly imageUrl: string; readonly mimeType: string }> {
    const formData = new FormData();
    formData.set("image", file);
    return this.parser.parseEvidence(
      await this.request(new URL("/api/obstacles/evidence", this.apiBaseUrl), {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: formData,
      }),
    );
  }

  public async create(request: CreatePhysicalObstacleRequest, accessToken: string): Promise<PhysicalObstacle> {
    const candidate = request.snappedCandidate;
    return this.parser.parseObstacle(
      await this.request(new URL("/api/obstacles", this.apiBaseUrl), {
        method: "POST",
        headers: this.jsonHeaders(accessToken),
        body: JSON.stringify({
          ...request,
          reportedLatitude: request.reportedCoordinate.latitude,
          reportedLongitude: request.reportedCoordinate.longitude,
          snappedLatitude: candidate.snappedCoordinate.latitude,
          snappedLongitude: candidate.snappedCoordinate.longitude,
          snapDistanceMeters: candidate.distanceMeters,
          osmWayId: candidate.osmWayId,
          segmentStartNodeId: candidate.segmentStartNodeId,
          segmentEndNodeId: candidate.segmentEndNodeId,
          observedAt: request.observedAt.toISOString(),
          expectedEndAt: request.expectedEndAt?.toISOString(),
          reportedCoordinate: undefined,
          snappedCandidate: undefined,
        }),
      }),
    );
  }

  public async vote(obstacleId: string, value: ObstacleVoteValue, accessToken: string): Promise<PhysicalObstacle> {
    return this.parser.parseObstacle(
      await this.request(new URL(`/api/obstacles/${obstacleId}/vote`, this.apiBaseUrl), {
        method: "PUT", headers: this.jsonHeaders(accessToken),
        body: JSON.stringify({ value, observedAt: new Date().toISOString() }),
      }),
    );
  }

  public async removeVote(obstacleId: string, accessToken: string): Promise<PhysicalObstacle> {
    return this.parser.parseObstacle(
      await this.request(new URL(`/api/obstacles/${obstacleId}/vote`, this.apiBaseUrl), {
        method: "DELETE", headers: this.jsonHeaders(accessToken),
      }),
    );
  }

  public async getMyProfile(accessToken: string): Promise<CommunityProfile> {
    return this.parser.parseProfile(
      await this.request(new URL("/api/obstacles/me/profile", this.apiBaseUrl), {
        headers: this.jsonHeaders(accessToken),
      }),
    );
  }

  private jsonHeaders(accessToken: string): HeadersInit {
    return { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` };
  }

  private async request(url: URL, init?: RequestInit): Promise<unknown> {
    const response = await fetch(url, { ...init, credentials: "include" });
    const body: unknown = await response.json().catch((): null => null);
    if (!response.ok) throw new Error(describeErrorResponse(body));
    return body;
  }
}

const validatedFieldLabels: Readonly<Record<string, string>> = {
  type: "tipo de obstáculo",
  description: "descripción",
  minimumClearWidthCentimeters: "anchura libre",
  verticalBarrierHeightCentimeters: "altura",
  affectedLengthMeters: "longitud afectada",
  stepCount: "número de escalones",
  expectedEndAt: "fecha estimada de retirada",
  snapDistanceMeters: "ubicación",
  evidence: "fotografía",
};

function describeErrorResponse(body: unknown): string {
  if (typeof body !== "object" || body === null) return "No se pudo completar la operación comunitaria.";
  const { error, details } = body as { readonly error?: unknown; readonly details?: unknown };
  if (Array.isArray(details) && details.length > 0) {
    const fields = details
      .map((issue: unknown): string => {
        const path = typeof issue === "object" && issue !== null ? (issue as { readonly path?: unknown }).path : undefined;
        const root = typeof path === "string" ? path.split(".")[0] ?? path : "";
        return validatedFieldLabels[root] ?? root;
      })
      .filter((field: string): boolean => field !== "");
    return `Revisa estos datos del obstáculo: ${[...new Set(fields)].join(", ")}.`;
  }
  return typeof error === "string" ? error : "No se pudo completar la operación comunitaria.";
}
