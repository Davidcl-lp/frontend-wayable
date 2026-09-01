import {
  CommunityProfile,
  CreatePhysicalObstacleRequest,
  GeographicBounds,
  ObstacleLocationCandidate,
  ObstacleVoteValue,
  PhysicalObstacle,
} from "../../domain/models/CommunityModels";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";

export interface CommunityRepository {
  list(bounds: GeographicBounds): Promise<readonly PhysicalObstacle[]>;
  findLocationCandidates(coordinate: GeoCoordinate, accessToken: string): Promise<readonly ObstacleLocationCandidate[]>;
  uploadEvidence(file: File, accessToken: string): Promise<{ readonly imageUrl: string; readonly mimeType: string }>;
  create(request: CreatePhysicalObstacleRequest, accessToken: string): Promise<PhysicalObstacle>;
  vote(obstacleId: string, value: ObstacleVoteValue, accessToken: string): Promise<PhysicalObstacle>;
  removeVote(obstacleId: string, accessToken: string): Promise<PhysicalObstacle>;
  getMyProfile(accessToken: string): Promise<CommunityProfile>;
}
