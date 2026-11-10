import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import {
  CommunityProfile,
  ObstacleLocationCandidate,
  ObstacleVoteValue,
  PhysicalObstacle,
  PhysicalObstacleStatus,
  PhysicalObstacleType,
  physicalObstacleTypes,
} from "../../domain/models/CommunityModels";

export class CommunityResponseParser {
  public parseObstacle(value: unknown): PhysicalObstacle {
    const item = this.record(value);
    const type = this.enumValue(item.type, physicalObstacleTypes, "obstacle type");
    const status = this.enumValue(
      item.status,
      ["pending", "verified", "disputed", "resolved", "rejected", "expired"] as const,
      "obstacle status",
    );
    const votes = this.record(item.votes);
    return {
      id: this.string(item.id),
      type: type as PhysicalObstacleType,
      status: status as PhysicalObstacleStatus,
      description: this.string(item.description),
      reportedCoordinate: this.coordinate(item.reportedCoordinate),
      snappedCoordinate: this.coordinate(item.snappedCoordinate),
      ...this.optionalNumber("locationAccuracyMeters", item.locationAccuracyMeters),
      snapDistanceMeters: this.number(item.snapDistanceMeters),
      ...this.optionalString("osmWayId", item.osmWayId),
      ...this.optionalString("segmentStartNodeId", item.segmentStartNodeId),
      ...this.optionalString("segmentEndNodeId", item.segmentEndNodeId),
      affectedSide: this.string(item.affectedSide) as PhysicalObstacle["affectedSide"],
      affectedDirection: this.string(item.affectedDirection) as PhysicalObstacle["affectedDirection"],
      affectedRadiusMeters: this.number(item.affectedRadiusMeters),
      blocksPassage: this.boolean(item.blocksPassage),
      ...this.optionalBoolean("canBeBypassed", item.canBeBypassed),
      ...this.optionalNumber("minimumClearWidthCentimeters", item.minimumClearWidthCentimeters),
      ...this.optionalNumber("verticalBarrierHeightCentimeters", item.verticalBarrierHeightCentimeters),
      ...this.optionalNumber("affectedLengthMeters", item.affectedLengthMeters),
      ...this.optionalNumber("stepCount", item.stepCount),
      ...this.optionalBoolean("hasRamp", item.hasRamp),
      ...this.optionalBoolean("hasHandrail", item.hasHandrail),
      permanence: this.string(item.permanence) as PhysicalObstacle["permanence"],
      ...(item.expectedEndAt === undefined ? {} : { expectedEndAt: new Date(this.string(item.expectedEndAt)) }),
      observedAt: new Date(this.string(item.observedAt)),
      confidence: this.number(item.confidence),
      authorId: this.string(item.authorId),
      authorDisplayName: this.string(item.authorDisplayName),
      evidenceImageUrls: this.array(item.evidenceImageUrls).map((url): string => this.string(url)),
      votes: {
        confirmPresent: this.number(votes.confirmPresent),
        confirmResolved: this.number(votes.confirmResolved),
        rejectInaccurate: this.number(votes.rejectInaccurate),
        ...(votes.currentUserVote === undefined
          ? {}
          : { currentUserVote: this.string(votes.currentUserVote) as ObstacleVoteValue }),
      },
      createdAt: new Date(this.string(item.createdAt)),
      updatedAt: new Date(this.string(item.updatedAt)),
    };
  }

  public parseObstacleList(value: unknown): readonly PhysicalObstacle[] {
    return this.array(value).map((item): PhysicalObstacle => this.parseObstacle(item));
  }

  public parseLocationCandidates(value: unknown): readonly ObstacleLocationCandidate[] {
    return this.array(value).map((candidate): ObstacleLocationCandidate => {
      const item = this.record(candidate);
      return {
        osmWayId: this.string(item.osmWayId),
        segmentStartNodeId: this.string(item.segmentStartNodeId),
        segmentEndNodeId: this.string(item.segmentEndNodeId),
        snappedCoordinate: this.coordinate(item.snappedCoordinate),
        distanceMeters: this.number(item.distanceMeters),
        ...this.optionalString("pathName", item.pathName),
      };
    });
  }

  public parseEvidence(value: unknown): { readonly imageUrl: string; readonly mimeType: string } {
    const item = this.record(value);
    return { imageUrl: this.string(item.imageUrl), mimeType: this.string(item.mimeType) };
  }

  public parseProfile(value: unknown): CommunityProfile {
    const item = this.record(value);
    return {
      userId: this.string(item.userId),
      score: this.number(item.score),
      weight: this.number(item.weight),
      level: this.string(item.level) as CommunityProfile["level"],
      positiveEvidence: this.number(item.positiveEvidence),
      negativeEvidence: this.number(item.negativeEvidence),
      obstacleCount: this.number(item.obstacleCount),
      voteCount: this.number(item.voteCount),
    };
  }

  private coordinate(value: unknown): GeoCoordinate {
    const tuple = this.array(value);
    if (tuple.length !== 2) throw new TypeError("The API returned an invalid coordinate.");
    return new GeoCoordinate(this.number(tuple[0]), this.number(tuple[1]));
  }
  private record(value: unknown): Record<string, unknown> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) throw new TypeError("The community API returned an invalid object.");
    return value as Record<string, unknown>;
  }
  private array(value: unknown): unknown[] {
    if (!Array.isArray(value)) throw new TypeError("The community API returned an invalid list.");
    return value;
  }
  private string(value: unknown): string {
    if (typeof value !== "string") throw new TypeError("The community API returned invalid text.");
    return value;
  }
  private number(value: unknown): number {
    if (typeof value !== "number" || !Number.isFinite(value)) throw new TypeError("The community API returned an invalid number.");
    return value;
  }
  private boolean(value: unknown): boolean {
    if (typeof value !== "boolean") throw new TypeError("The community API returned an invalid boolean.");
    return value;
  }
  private enumValue<Value extends string>(value: unknown, values: readonly Value[], label: string): Value {
    if (typeof value !== "string" || !values.includes(value as Value)) throw new TypeError(`The community API returned an invalid ${label}.`);
    return value as Value;
  }
  private optionalString<Key extends string>(key: Key, value: unknown): Partial<Record<Key, string>> {
    return value === undefined ? {} : { [key]: this.string(value) } as Partial<Record<Key, string>>;
  }
  private optionalNumber<Key extends string>(key: Key, value: unknown): Partial<Record<Key, number>> {
    return value === undefined ? {} : { [key]: this.number(value) } as Partial<Record<Key, number>>;
  }
  private optionalBoolean<Key extends string>(key: Key, value: unknown): Partial<Record<Key, boolean>> {
    return value === undefined ? {} : { [key]: this.boolean(value) } as Partial<Record<Key, boolean>>;
  }
}
