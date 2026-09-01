import { ReactNode } from "react";
import { FiAlertTriangle, FiCheck, FiCheckCircle, FiClock, FiHelpCircle, FiXCircle } from "react-icons/fi";
import {
  TbArrowAutofitWidth,
  TbBarrierBlock,
  TbCone,
  TbHelpCircle,
  TbRoadOff,
  TbStairs,
  TbStairsUp,
} from "react-icons/tb";
import { IconType } from "react-icons";
import { ChoiceOption } from "@/shared/components/ChoiceGroup";
import { Tone } from "@/shared/components/Tone";
import {
  CommunityProfile,
  ObstacleDirection,
  ObstaclePathSide,
  ObstaclePermanence,
  PhysicalObstacle,
  PhysicalObstacleStatus,
  PhysicalObstacleType,
  physicalObstacleOptions,
} from "../domain/models/CommunityModels";

export interface ObstacleStatusPresentation {
  readonly label: string;
  readonly shortLabel: string;
  readonly tone: Tone;
  readonly icon: ReactNode;
}

export const obstacleStatusPresentation: Readonly<
  Record<PhysicalObstacleStatus, ObstacleStatusPresentation>
> = {
  pending: { label: "Pendiente de confirmar", shortLabel: "Pendiente", tone: "warning", icon: <FiAlertTriangle /> },
  verified: { label: "Verificado por la comunidad", shortLabel: "Verificado", tone: "brand", icon: <FiCheckCircle /> },
  disputed: { label: "Información discutida", shortLabel: "Discutido", tone: "danger", icon: <FiHelpCircle /> },
  resolved: { label: "Resuelto", shortLabel: "Resuelto", tone: "neutral", icon: <FiCheck /> },
  rejected: { label: "Información rechazada", shortLabel: "Rechazado", tone: "neutral", icon: <FiXCircle /> },
  expired: { label: "Reporte caducado", shortLabel: "Caducado", tone: "neutral", icon: <FiClock /> },
};

export const obstacleTypeIcons: Readonly<Record<PhysicalObstacleType, IconType>> = {
  blocked_passage: TbBarrierBlock,
  narrow_passage: TbArrowAutofitWidth,
  damaged_surface: TbRoadOff,
  raised_kerb: TbStairsUp,
  unexpected_steps: TbStairs,
  temporary_works: TbCone,
  other_physical_obstacle: TbHelpCircle,
};

export function getObstacleTypeLabel(type: PhysicalObstacleType): string {
  return (
    physicalObstacleOptions.find((option): boolean => option.value === type)?.label ??
    "Obstáculo"
  );
}

export const communityLevelLabels: Readonly<Record<CommunityProfile["level"], string>> = {
  new: "Nuevo",
  contributor: "Colaborador",
  trusted: "Fiable",
  expert: "Experto",
};

export const obstacleSideOptions: readonly ChoiceOption<ObstaclePathSide>[] = [
  { value: "whole_width", label: "Todo el paso" },
  { value: "left", label: "Lado izquierdo" },
  { value: "right", label: "Lado derecho" },
  { value: "crossing", label: "Cruce" },
  { value: "unknown", label: "No lo sé" },
];

export const obstacleDirectionOptions: readonly ChoiceOption<ObstacleDirection>[] = [
  { value: "both", label: "Ambas direcciones" },
  { value: "forward", label: "Una dirección" },
  { value: "reverse", label: "Dirección contraria" },
];

export const obstaclePermanenceOptions: readonly ChoiceOption<ObstaclePermanence>[] = [
  { value: "temporary", label: "Temporal" },
  { value: "permanent", label: "Permanente" },
  { value: "unknown", label: "No lo sé" },
];

export interface ObstacleFact {
  readonly label: string;
  readonly value: string;
}

const dateFormatter = new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });

export function getObstacleFacts(obstacle: PhysicalObstacle): readonly ObstacleFact[] {
  const facts: ObstacleFact[] = [
    { label: "Paso", value: obstacle.blocksPassage ? "Bloqueado" : "Parcial, queda hueco" },
  ];

  if (obstacle.minimumClearWidthCentimeters !== undefined) {
    facts.push({ label: "Anchura libre", value: `${obstacle.minimumClearWidthCentimeters} cm` });
  }
  if (obstacle.verticalBarrierHeightCentimeters !== undefined) {
    facts.push({ label: "Altura", value: `${obstacle.verticalBarrierHeightCentimeters} cm` });
  }
  if (obstacle.stepCount !== undefined) {
    facts.push({ label: "Escalones", value: String(obstacle.stepCount) });
  }
  if (obstacle.affectedLengthMeters !== undefined) {
    facts.push({ label: "Longitud afectada", value: `${obstacle.affectedLengthMeters} m` });
  }
  facts.push({
    label: "Rodeo por la acera",
    value: obstacle.canBeBypassed === undefined
      ? "Sin datos"
      : obstacle.canBeBypassed ? "Es posible" : "No es posible",
  });
  if (obstacle.expectedEndAt !== undefined) {
    facts.push({ label: "Retirada prevista", value: dateFormatter.format(obstacle.expectedEndAt) });
  }

  return facts;
}

export function getObstacleSideLabel(side: ObstaclePathSide): string {
  return obstacleSideOptions.find((option): boolean => option.value === side)?.label ?? "No lo sé";
}

export const obstaclePermanenceLabels: Readonly<Record<ObstaclePermanence, string>> = {
  temporary: "Temporal",
  permanent: "Permanente",
  unknown: "Duración desconocida",
};

export function formatRelativeDay(date: Date): string {
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000));
  if (days === 0) return "hoy";
  if (days === 1) return "ayer";
  return `hace ${days} días`;
}
