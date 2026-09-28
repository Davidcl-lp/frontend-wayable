import { RouteManeuver, TurnDirection } from "../../domain/models/RouteManeuver";
import { GuidanceEvent } from "../../domain/services/NavigationGuide";
import { formatDistance } from "./formatRouteMetrics";

const turnPhrases: Readonly<Record<TurnDirection, string>> = {
  straight: "sigue recto",
  slight_left: "gira ligeramente a la izquierda",
  left: "gira a la izquierda",
  sharp_left: "gira completamente a la izquierda",
  slight_right: "gira ligeramente a la derecha",
  right: "gira a la derecha",
  sharp_right: "gira completamente a la derecha",
  u_turn: "da media vuelta",
};

const cardinalNames = ["el norte", "el noreste", "el este", "el sureste", "el sur", "el suroeste", "el oeste", "el noroeste"];

const relativeDirectionWords: Readonly<Record<number, string>> = {
  12: "de frente",
  1: "de frente, un poco a la derecha",
  2: "en diagonal a tu derecha",
  3: "a tu derecha",
  4: "detrás de ti, a la derecha",
  5: "detrás de ti, un poco a la derecha",
  6: "detrás de ti",
  7: "detrás de ti, un poco a la izquierda",
  8: "detrás de ti, a la izquierda",
  9: "a tu izquierda",
  10: "en diagonal a tu izquierda",
  11: "de frente, un poco a la izquierda",
};

export function describeRelativeDirection(clockHour: number): string {
  return relativeDirectionWords[clockHour] ?? "de frente";
}

export function describeCardinal(bearingDegrees: number): string {
  return `hacia ${cardinalNames[Math.round(bearingDegrees / 45) % 8]}`;
}

function describeDirection(clockHour: number | null, bearingDegrees: number): string {
  return clockHour === null ? describeCardinal(bearingDegrees) : describeRelativeDirection(clockHour);
}

function streetPart(maneuver: RouteManeuver): string {
  if (maneuver.streetName !== null) return ` por ${maneuver.streetName}`;
  if (maneuver.pathType === "sidewalk") return " por la acera";
  if (maneuver.pathType === "footway" || maneuver.pathType === "pedestrian") return " por el camino peatonal";
  return "";
}

function describeCrossing(maneuver: RouteManeuver): string {
  const crossing = maneuver.crossing;
  if (crossing === null || crossing.hasSignals === null) return "cruza por el paso de peatones";
  if (!crossing.hasSignals) return "cruza por el paso de peatones sin semáforo, con cuidado";
  return crossing.hasSoundSignal === true
    ? "cruza por el paso de peatones con semáforo y señal acústica"
    : "cruza por el paso de peatones con semáforo";
}

export function describeManeuverAction(maneuver: RouteManeuver): string {
  const turn = maneuver.direction === "straight" ? "" : `${turnPhrases[maneuver.direction]} y `;
  switch (maneuver.type) {
    case "cross":
      return `${turn}${describeCrossing(maneuver)}`;
    case "steps":
      return `${turn}${maneuver.stepCount === null ? "toma las escaleras" : `toma las escaleras, ${maneuver.stepCount} escalones`}`;
    case "continue":
      return `sigue recto${streetPart(maneuver)}`;
    case "arrive":
      return "llegarás a tu destino";
    case "depart":
    case "turn":
      return `${turnPhrases[maneuver.direction]}${streetPart(maneuver)}`;
  }
}

export function describeNextStep(maneuver: RouteManeuver | null, distanceMeters: number | null): string {
  if (maneuver === null) return "Sigue la ruta resaltada";
  const action = capitalize(describeManeuverAction(maneuver));
  return distanceMeters === null || distanceMeters < 15 ? action : `En ${formatDistance(distanceMeters)}, ${describeManeuverAction(maneuver)}`;
}

export function describeGuidanceEvent(event: GuidanceEvent, destinationLabel: string): string {
  switch (event.kind) {
    case "start":
      return `Navegación iniciada hacia ${destinationLabel}. El camino empieza ${describeDirection(event.clockHour, event.bearingDegrees)}.${event.clockHour !== null && event.clockHour !== 12 ? " Gira despacio hasta tenerlo de frente." : ""}`;
    case "aligned":
      return "Bien, ese es el camino. Empieza a caminar.";
    case "upcoming":
      return `En unos ${spokenDistance(event.distanceMeters >= 28 ? 40 : 20)}, ${describeManeuverAction(event.maneuver)}.`;
    case "now":
      return event.maneuver.type === "arrive"
        ? `Estás llegando a ${destinationLabel}.`
        : `Ahora, ${describeManeuverAction(event.maneuver)}.`;
    case "off_route":
      return `Te has salido de la ruta. El camino está a unos ${spokenDistance(roundForSpeech(event.distanceMeters))}, ${describeDirection(event.clockHour, event.bearingDegrees)}. Estoy buscando otra ruta.`;
    case "back_on_route":
      return "Has vuelto a la ruta.";
    case "rerouted":
      return `He calculado una ruta nueva desde aquí. Quedan unos ${spokenDistance(roundForSpeech(event.remainingMeters))}.${event.clockHour === null ? "" : ` El camino sigue ${describeRelativeDirection(event.clockHour)}.`}`;
    case "reroute_failed":
      return "No he podido calcular una ruta nueva desde aquí. Vuelve hacia el camino anterior o pide ayuda.";
    case "progress":
      return `Quedan unos ${spokenDistance(event.remainingMeters)} hasta ${destinationLabel}.`;
  }
}

export function vibrationFor(event: GuidanceEvent): readonly number[] | null {
  switch (event.kind) {
    case "now":
      return [300, 120, 300];
    case "off_route":
    case "reroute_failed":
      return [700, 200, 700];
    case "upcoming":
      return [150];
    case "aligned":
      return [80, 60, 80];
    case "rerouted":
      return [200, 100, 200, 100, 200];
    default:
      return null;
  }
}

export function spokenDistance(meters: number): string {
  if (meters < 1_000) return `${Math.round(meters)} metros`;
  const kilometres = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format(meters / 1_000);
  return `${kilometres} ${kilometres === "1" ? "kilómetro" : "kilómetros"}`;
}

function roundForSpeech(meters: number): number {
  const step = meters < 100 ? 5 : 10;
  return Math.max(step, Math.round(meters / step) * step);
}

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase("es") + text.slice(1);
}
