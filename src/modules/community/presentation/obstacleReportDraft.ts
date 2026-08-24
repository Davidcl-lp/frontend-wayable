import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { ChoiceOption } from "@/shared/components/ChoiceGroup";
import {
  CreatePhysicalObstacleRequest,
  ObstacleDirection,
  ObstacleLocationCandidate,
  ObstaclePathSide,
  ObstaclePermanence,
  PhysicalObstacleType,
  physicalObstacleTypes,
} from "../domain/models/CommunityModels";

export type ReportAnswer = "yes" | "no" | "unknown";
export type ClearWidthRange = "under_60" | "from_60_to_90" | "from_90_to_120" | "over_120";
export type KerbHeightRange = "flush" | "up_to_3" | "from_3_to_7" | "over_7";

export interface ReportDetails {
  readonly type: PhysicalObstacleType;
  readonly affectedSide: ObstaclePathSide;
  readonly affectedDirection: ObstacleDirection;
  readonly blocksPassage: ReportAnswer;
  readonly canBeBypassed: ReportAnswer;
  readonly clearWidth: ClearWidthRange | "unknown";
  readonly kerbHeight: KerbHeightRange | "unknown";
  readonly affectedLengthMeters: string;
  readonly stepCount: string;
  readonly hasRamp: ReportAnswer;
  readonly hasHandrail: ReportAnswer;
  readonly permanence: ObstaclePermanence;
  readonly expectedEndDate: string;
  readonly observedAt: string;
  readonly description: string;
}

export interface ObstacleReportDraft {
  readonly step: number;
  readonly coordinate: GeoCoordinate;
  readonly accuracyMeters?: number;
  readonly candidate: ObstacleLocationCandidate | null;
  readonly details: ReportDetails;
}

export const reportStepTitles = ["Ubicación", "Tipo", "Impacto", "Evidencia", "Revisión"] as const;

export const blocksPassageOptions: readonly ChoiceOption<ReportAnswer>[] = [
  { value: "yes", label: "Sí" },
  { value: "no", label: "No, queda paso" },
  { value: "unknown", label: "No lo sé" },
];

export const reportAnswerOptions: readonly ChoiceOption<ReportAnswer>[] = [
  { value: "yes", label: "Sí" },
  { value: "no", label: "No" },
  { value: "unknown", label: "No lo sé" },
];

const clearWidthRangeOptions: readonly ChoiceOption<ClearWidthRange>[] = [
  { value: "under_60", label: "Menos de 60 cm" },
  { value: "from_60_to_90", label: "60–90 cm" },
  { value: "from_90_to_120", label: "90–120 cm" },
  { value: "over_120", label: "Más de 120 cm" },
];

const kerbHeightRangeOptions: readonly ChoiceOption<KerbHeightRange>[] = [
  { value: "flush", label: "A ras", description: "Sin resalte" },
  { value: "up_to_3", label: "Hasta 3 cm", description: "Pequeño resalte" },
  { value: "from_3_to_7", label: "3–7 cm", description: "Escalón bajo" },
  { value: "over_7", label: "Más de 7 cm", description: "Escalón completo" },
];

const unknownOption = { value: "unknown", label: "No lo sé" } as const;

export function getClearWidthOptions(
  type: PhysicalObstacleType,
): readonly ChoiceOption<ClearWidthRange | "unknown">[] {
  return type === "narrow_passage" ? clearWidthRangeOptions : [...clearWidthRangeOptions, unknownOption];
}

export const kerbHeightOptions: readonly ChoiceOption<KerbHeightRange>[] = kerbHeightRangeOptions;

const clearWidthCentimeters: Readonly<Record<ClearWidthRange, number>> = {
  under_60: 45,
  from_60_to_90: 60,
  from_90_to_120: 90,
  over_120: 120,
};

const kerbHeightCentimeters: Readonly<Record<KerbHeightRange, number>> = {
  flush: 0,
  up_to_3: 3,
  from_3_to_7: 7,
  over_7: 10,
};

export function createInitialDetails(now: Date): ReportDetails {
  return {
    type: "blocked_passage",
    affectedSide: "whole_width",
    affectedDirection: "both",
    blocksPassage: "unknown",
    canBeBypassed: "unknown",
    clearWidth: "unknown",
    kerbHeight: "unknown",
    affectedLengthMeters: "",
    stepCount: "1",
    hasRamp: "unknown",
    hasHandrail: "unknown",
    permanence: "unknown",
    expectedEndDate: "",
    observedAt: toLocalDateTimeInput(now),
    description: "",
  };
}

export function asksForClearWidth(details: ReportDetails): boolean {
  return details.type === "narrow_passage" || details.blocksPassage === "no";
}

export function isImpactComplete(details: ReportDetails): boolean {
  if (details.type === "narrow_passage" && details.clearWidth === "unknown") return false;
  if (details.type === "raised_kerb" && details.kerbHeight === "unknown") return false;
  if (details.type === "unexpected_steps" && !(Number(details.stepCount) >= 1)) return false;
  return true;
}

export function isContextComplete(details: ReportDetails): boolean {
  const observedAt = new Date(details.observedAt);
  return details.description.trim().length >= 3
    && !Number.isNaN(observedAt.getTime())
    && (details.permanence !== "temporary" || details.expectedEndDate !== "");
}

export function buildObstacleRequest(draft: ObstacleReportDraft): CreatePhysicalObstacleRequest | null {
  const { candidate, details } = draft;
  if (candidate === null) return null;

  const blocksPassage = details.blocksPassage !== "no";
  const width = asksForClearWidth(details) && details.clearWidth !== "unknown"
    ? clearWidthCentimeters[details.clearWidth]
    : undefined;
  const height = details.type === "raised_kerb" && details.kerbHeight !== "unknown"
    ? kerbHeightCentimeters[details.kerbHeight]
    : undefined;
  const length = details.type === "damaged_surface" ? parseOptionalNumber(details.affectedLengthMeters) : undefined;
  const steps = details.type === "unexpected_steps" ? parseOptionalNumber(details.stepCount) : undefined;

  return {
    type: details.type,
    description: details.description.trim(),
    reportedCoordinate: draft.coordinate,
    snappedCandidate: candidate,
    ...(draft.accuracyMeters === undefined ? {} : { locationAccuracyMeters: draft.accuracyMeters }),
    affectedSide: details.affectedSide,
    affectedDirection: details.affectedDirection,
    affectedRadiusMeters: 3,
    blocksPassage,
    ...(details.canBeBypassed === "unknown" ? {} : { canBeBypassed: details.canBeBypassed === "yes" }),
    ...(width === undefined ? {} : { minimumClearWidthCentimeters: width }),
    ...(height === undefined ? {} : { verticalBarrierHeightCentimeters: height }),
    ...(length === undefined ? {} : { affectedLengthMeters: length }),
    ...(steps === undefined
      ? {}
      : {
        stepCount: Math.round(steps),
        hasRamp: details.hasRamp === "yes",
        hasHandrail: details.hasHandrail === "yes",
      }),
    permanence: details.permanence,
    ...(details.permanence === "temporary" && details.expectedEndDate !== ""
      ? { expectedEndAt: new Date(`${details.expectedEndDate}T23:59:59`) }
      : {}),
    observedAt: new Date(details.observedAt),
  };
}

export function getClearWidthLabel(details: ReportDetails): string | null {
  if (!asksForClearWidth(details) || details.clearWidth === "unknown") return null;
  return clearWidthRangeOptions.find((option): boolean => option.value === details.clearWidth)?.label ?? null;
}

export function getKerbHeightLabel(details: ReportDetails): string | null {
  if (details.type !== "raised_kerb" || details.kerbHeight === "unknown") return null;
  return kerbHeightRangeOptions.find((option): boolean => option.value === details.kerbHeight)?.label ?? null;
}

export function toLocalDateTimeInput(date: Date): string {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return offsetDate.toISOString().slice(0, 16);
}

function parseOptionalNumber(value: string): number | undefined {
  const parsed = Number(value);
  return value === "" || !Number.isFinite(parsed) ? undefined : parsed;
}

/* ---------- Device storage ---------- */

const draftStorageKey = "wayable.community-obstacle-draft.v2";

export function saveReportDraft(draft: ObstacleReportDraft): void {
  try {
    window.localStorage.setItem(draftStorageKey, JSON.stringify({
      step: draft.step,
      latitude: draft.coordinate.latitude,
      longitude: draft.coordinate.longitude,
      accuracyMeters: draft.accuracyMeters,
      candidate: draft.candidate === null ? null : {
        ...draft.candidate,
        snappedCoordinate: undefined,
        snappedLatitude: draft.candidate.snappedCoordinate.latitude,
        snappedLongitude: draft.candidate.snappedCoordinate.longitude,
      },
      details: draft.details,
    }));
  } catch {
  }
}

export function clearReportDraft(): void {
  try {
    window.localStorage.removeItem(draftStorageKey);
  } catch {
  }
}

export function readReportDraft(now: Date): ObstacleReportDraft | null {
  try {
    const storedValue = window.localStorage.getItem(draftStorageKey);
    return storedValue === null ? null : parseDraft(JSON.parse(storedValue), now);
  } catch {
    return null;
  }
}

function parseDraft(value: unknown, now: Date): ObstacleReportDraft | null {
  if (!isRecord(value)) return null;
  const step = typeof value.step === "number" && Number.isInteger(value.step)
    ? Math.min(Math.max(value.step, 0), reportStepTitles.length - 1)
    : 0;
  const coordinate = parseCoordinate(value.latitude, value.longitude);
  if (coordinate === null) return null;
  const candidate = parseCandidate(value.candidate);

  return {
    step: candidate === null ? 0 : step,
    coordinate,
    ...(typeof value.accuracyMeters === "number" ? { accuracyMeters: value.accuracyMeters } : {}),
    candidate,
    details: parseDetails(value.details, createInitialDetails(now)),
  };
}

function parseCandidate(value: unknown): ObstacleLocationCandidate | null {
  if (!isRecord(value)) return null;
  const snappedCoordinate = parseCoordinate(value.snappedLatitude, value.snappedLongitude);
  if (
    snappedCoordinate === null ||
    typeof value.osmWayId !== "string" ||
    typeof value.segmentStartNodeId !== "string" ||
    typeof value.segmentEndNodeId !== "string" ||
    typeof value.distanceMeters !== "number"
  ) {
    return null;
  }

  return {
    osmWayId: value.osmWayId,
    segmentStartNodeId: value.segmentStartNodeId,
    segmentEndNodeId: value.segmentEndNodeId,
    snappedCoordinate,
    distanceMeters: value.distanceMeters,
    ...(typeof value.pathName === "string" ? { pathName: value.pathName } : {}),
  };
}

function parseDetails(value: unknown, fallback: ReportDetails): ReportDetails {
  if (!isRecord(value)) return fallback;

  return {
    type: pick(value.type, physicalObstacleTypes, fallback.type),
    affectedSide: pick(value.affectedSide, ["left", "right", "crossing", "whole_width", "unknown"], fallback.affectedSide),
    affectedDirection: pick(value.affectedDirection, ["both", "forward", "reverse"], fallback.affectedDirection),
    blocksPassage: pick(value.blocksPassage, answers, fallback.blocksPassage),
    canBeBypassed: pick(value.canBeBypassed, answers, fallback.canBeBypassed),
    clearWidth: pick(value.clearWidth, ["under_60", "from_60_to_90", "from_90_to_120", "over_120", "unknown"], fallback.clearWidth),
    kerbHeight: pick(value.kerbHeight, ["flush", "up_to_3", "from_3_to_7", "over_7", "unknown"], fallback.kerbHeight),
    affectedLengthMeters: text(value.affectedLengthMeters, fallback.affectedLengthMeters),
    stepCount: text(value.stepCount, fallback.stepCount),
    hasRamp: pick(value.hasRamp, answers, fallback.hasRamp),
    hasHandrail: pick(value.hasHandrail, answers, fallback.hasHandrail),
    permanence: pick(value.permanence, ["temporary", "permanent", "unknown"], fallback.permanence),
    expectedEndDate: text(value.expectedEndDate, fallback.expectedEndDate),
    observedAt: text(value.observedAt, fallback.observedAt),
    description: text(value.description, fallback.description).slice(0, 500),
  };
}

const answers: readonly ReportAnswer[] = ["yes", "no", "unknown"];

function pick<Value extends string>(value: unknown, allowed: readonly Value[], fallback: Value): Value {
  return allowed.find((candidate: Value): boolean => candidate === value) ?? fallback;
}

function text(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function parseCoordinate(latitude: unknown, longitude: unknown): GeoCoordinate | null {
  if (typeof latitude !== "number" || typeof longitude !== "number") return null;
  try {
    return new GeoCoordinate(latitude, longitude);
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
