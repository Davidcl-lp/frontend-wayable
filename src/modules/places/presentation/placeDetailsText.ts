import { Tone } from "@/shared/components/Tone";
import {
  AccessibilityAnswer,
  DailyOpeningHours,
  OpeningInterval,
  OpeningSchedule,
} from "../domain/models/PlaceDetails";

export interface AccessibilityLine {
  readonly text: string;
  readonly tone: Tone;
}

const entranceLines: Readonly<Record<AccessibilityAnswer, AccessibilityLine>> = {
  yes: { text: "Entrada accesible en silla de ruedas", tone: "brand" },
  limited: { text: "Acceso limitado en silla de ruedas", tone: "warning" },
  no: { text: "Entrada no accesible en silla de ruedas", tone: "danger" },
  unknown: { text: "Sin datos sobre la entrada", tone: "neutral" },
};

const toiletLines: Readonly<Record<AccessibilityAnswer, AccessibilityLine>> = {
  yes: { text: "Aseo adaptado", tone: "brand" },
  limited: { text: "Aseo parcialmente adaptado", tone: "warning" },
  no: { text: "Sin aseo adaptado", tone: "danger" },
  unknown: { text: "Sin datos sobre el aseo", tone: "neutral" },
};

export function describeEntrance(answer: AccessibilityAnswer): AccessibilityLine {
  return entranceLines[answer];
}

export function describeToilets(answer: AccessibilityAnswer): AccessibilityLine {
  return toiletLines[answer];
}

function parseLocalDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

const weekdayFormatter = new Intl.DateTimeFormat("es-ES", { weekday: "long" });

export function describeDay(day: DailyOpeningHours, daysFromToday: number): string {
  if (daysFromToday === 0) return "Hoy";
  if (daysFromToday === 1) return "Mañana";
  const weekday = weekdayFormatter.format(parseLocalDate(day.date));
  return weekday.charAt(0).toLocaleUpperCase("es") + weekday.slice(1);
}

export function describeIntervals(intervals: readonly OpeningInterval[]): string {
  if (intervals.length === 0) return "Cerrado";
  return intervals
    .map((interval: OpeningInterval): string => `${interval.opens}–${interval.closes}`)
    .join(", ");
}

function describeWhen(schedule: OpeningSchedule, daysFromToday: number, at: string): string {
  if (daysFromToday === 0) return `a las ${at}`;
  if (daysFromToday === 1) return `mañana a las ${at}`;
  const day = schedule.days[daysFromToday];
  return day === undefined
    ? `a las ${at}`
    : `el ${weekdayFormatter.format(parseLocalDate(day.date))} a las ${at}`;
}

export interface OpeningStatusLine {
  readonly label: string;
  readonly detail?: string;
  readonly tone: Tone;
}

export function describeOpeningStatus(schedule: OpeningSchedule): OpeningStatusLine {
  if (!schedule.isInterpreted || schedule.status === "unknown") {
    return { label: "Horario sin confirmar", tone: "neutral" };
  }
  const change = schedule.nextChange;
  if (schedule.status === "open") {
    return {
      label: "Abierto ahora",
      ...(change === null ? {} : { detail: `Cierra ${describeWhen(schedule, change.daysFromToday, change.at)}` }),
      tone: "brand",
    };
  }
  return {
    label: "Cerrado ahora",
    ...(change === null ? {} : { detail: `Abre ${describeWhen(schedule, change.daysFromToday, change.at)}` }),
    tone: "warning",
  };
}
