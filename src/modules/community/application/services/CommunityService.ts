import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { CommunityRepository } from "../repositories/CommunityRepository";
import {
  CommunityProfile,
  CreatePhysicalObstacleRequest,
  GeographicBounds,
  ObstacleLocationCandidate,
  ObstacleVoteValue,
  PhysicalObstacle,
} from "../../domain/models/CommunityModels";

export class CommunityService {
  public constructor(private readonly repository: CommunityRepository) {}
  public list(bounds: GeographicBounds): Promise<readonly PhysicalObstacle[]> {
    return this.repository.list(bounds);
  }
  public findLocationCandidates(coordinate: GeoCoordinate, accessToken: string): Promise<readonly ObstacleLocationCandidate[]> {
    return this.repository.findLocationCandidates(coordinate, accessToken);
  }
  public async create(request: CreatePhysicalObstacleRequest, image: File | null, accessToken: string): Promise<PhysicalObstacle> {
    const evidence = image === null ? undefined : await this.repository.uploadEvidence(image, accessToken);
    return this.repository.create({ ...request, ...(evidence === undefined ? {} : { evidence }) }, accessToken);
  }
  public vote(obstacleId: string, value: ObstacleVoteValue, accessToken: string): Promise<PhysicalObstacle> {
    return this.repository.vote(obstacleId, value, accessToken);
  }
  public removeVote(obstacleId: string, accessToken: string): Promise<PhysicalObstacle> {
    return this.repository.removeVote(obstacleId, accessToken);
  }
  public getMyProfile(accessToken: string): Promise<CommunityProfile> {
    return this.repository.getMyProfile(accessToken);
  }
}
