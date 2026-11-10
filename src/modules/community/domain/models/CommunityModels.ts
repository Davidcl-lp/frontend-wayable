import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";

export const physicalObstacleTypes = [
  "blocked_passage", "narrow_passage", "damaged_surface", "raised_kerb",
  "unexpected_steps", "temporary_works", "other_physical_obstacle",
] as const;
export type PhysicalObstacleType = (typeof physicalObstacleTypes)[number];
export type PhysicalObstacleStatus = "pending" | "verified" | "disputed" | "resolved" | "rejected" | "expired";
export type ObstacleVoteValue = "confirm_present" | "confirm_resolved" | "reject_inaccurate";
export type ObstaclePathSide = "left" | "right" | "crossing" | "whole_width" | "unknown";
export type ObstacleDirection = "both" | "forward" | "reverse";
export type ObstaclePermanence = "temporary" | "permanent" | "unknown";

export interface ObstacleVoteSummary {
  readonly confirmPresent: number;
  readonly confirmResolved: number;
  readonly rejectInaccurate: number;
  readonly currentUserVote?: ObstacleVoteValue;
}

export interface PhysicalObstacle {
  readonly id: string;
  readonly type: PhysicalObstacleType;
  readonly status: PhysicalObstacleStatus;
  readonly description: string;
  readonly reportedCoordinate: GeoCoordinate;
  readonly snappedCoordinate: GeoCoordinate;
  readonly locationAccuracyMeters?: number;
  readonly snapDistanceMeters: number;
  readonly osmWayId?: string;
  readonly segmentStartNodeId?: string;
  readonly segmentEndNodeId?: string;
  readonly affectedSide: ObstaclePathSide;
  readonly affectedDirection: ObstacleDirection;
  readonly affectedRadiusMeters: number;
  readonly blocksPassage: boolean;
  readonly canBeBypassed?: boolean;
  readonly minimumClearWidthCentimeters?: number;
  readonly verticalBarrierHeightCentimeters?: number;
  readonly affectedLengthMeters?: number;
  readonly stepCount?: number;
  readonly hasRamp?: boolean;
  readonly hasHandrail?: boolean;
  readonly permanence: ObstaclePermanence;
  readonly expectedEndAt?: Date;
  readonly observedAt: Date;
  readonly confidence: number;
  readonly authorId: string;
  readonly authorDisplayName: string;
  readonly evidenceImageUrls: readonly string[];
  readonly votes: ObstacleVoteSummary;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ObstacleLocationCandidate {
  readonly osmWayId: string;
  readonly segmentStartNodeId: string;
  readonly segmentEndNodeId: string;
  readonly snappedCoordinate: GeoCoordinate;
  readonly distanceMeters: number;
  readonly pathName?: string;
}

export interface GeographicBounds {
  readonly south: number;
  readonly west: number;
  readonly north: number;
  readonly east: number;
}

export interface CommunityProfile {
  readonly userId: string;
  readonly score: number;
  readonly weight: number;
  readonly level: "new" | "contributor" | "trusted" | "expert";
  readonly positiveEvidence: number;
  readonly negativeEvidence: number;
  readonly obstacleCount: number;
  readonly voteCount: number;
}

export interface CreatePhysicalObstacleRequest {
  readonly type: PhysicalObstacleType;
  readonly description: string;
  readonly reportedCoordinate: GeoCoordinate;
  readonly snappedCandidate: ObstacleLocationCandidate;
  readonly locationAccuracyMeters?: number;
  readonly affectedSide: ObstaclePathSide;
  readonly affectedDirection: ObstacleDirection;
  readonly affectedRadiusMeters: number;
  readonly blocksPassage: boolean;
  readonly canBeBypassed?: boolean;
  readonly minimumClearWidthCentimeters?: number;
  readonly verticalBarrierHeightCentimeters?: number;
  readonly affectedLengthMeters?: number;
  readonly stepCount?: number;
  readonly hasRamp?: boolean;
  readonly hasHandrail?: boolean;
  readonly permanence: ObstaclePermanence;
  readonly expectedEndAt?: Date;
  readonly observedAt: Date;
  readonly evidence?: { readonly imageUrl: string; readonly mimeType: string };
}

export const physicalObstacleOptions: readonly {
  readonly value: PhysicalObstacleType;
  readonly label: string;
  readonly description: string;
}[] = [
  { value: "blocked_passage", label: "Paso bloqueado", description: "Un objeto, vehículo u obra impide continuar." },
  { value: "narrow_passage", label: "Paso estrecho", description: "La anchura disponible dificulta el paso." },
  { value: "damaged_surface", label: "Pavimento deteriorado", description: "Baches, roturas o superficie muy irregular." },
  { value: "raised_kerb", label: "Bordillo elevado", description: "No hay rebaje o tiene demasiada altura." },
  { value: "unexpected_steps", label: "Escalones", description: "Hay escalones no reflejados en el mapa." },
  { value: "temporary_works", label: "Obras temporales", description: "Una obra afecta temporalmente al itinerario." },
  { value: "other_physical_obstacle", label: "Otro obstáculo", description: "Otra barrera física relevante." },
];
