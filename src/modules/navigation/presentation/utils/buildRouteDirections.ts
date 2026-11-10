import { MapLocation } from "../../domain/models/MapLocation";
import { RoutePath } from "../../domain/models/RoutePath";
import { routeWarningLabels } from "../routeWarningLabels";
import { formatDistance, formatDuration } from "./formatRouteMetrics";
import { describeManeuverAction } from "./navigationGuidanceText";

export type RouteDirectionKind = "depart" | "follow" | "arrive" | "caution";

export interface RouteDirection {
  readonly kind: RouteDirectionKind;
  readonly title: string;
  readonly description: string;
}

export function buildRouteDirections(
  origin: MapLocation,
  destination: MapLocation,
  routePath: RoutePath,
): readonly RouteDirection[] {
  const cautions = routePath.accessibility.warningCodes.map(
    (warningCode): RouteDirection => ({
      kind: "caution",
      title: "Ten en cuenta",
      description: routeWarningLabels[warningCode],
    }),
  );

  if (routePath.maneuvers.length > 0) {
    const steps = routePath.maneuvers.map((maneuver, index): RouteDirection => {
      const number = `${index + 1} · `;
      if (maneuver.type === "depart") {
        return {
          kind: "depart",
          title: `${number}Sal de ${origin.label}`,
          description: `${capitalize(describeManeuverAction({ ...maneuver, direction: "straight", type: "continue" }))} durante ${formatDistance(maneuver.distanceToNextMeters)}.`,
        };
      }
      if (maneuver.type === "arrive") {
        return { kind: "arrive", title: `${number}Llega a ${destination.label}`, description: destination.address };
      }
      return {
        kind: "follow",
        title: `${number}${capitalize(describeManeuverAction(maneuver))}`,
        description: `Después, ${formatDistance(maneuver.distanceToNextMeters)} hasta la siguiente indicación.`,
      };
    });
    return [...steps, ...cautions];
  }

  return [
    {
      kind: "depart",
      title: `1 · Sal de ${origin.label}`,
      description: "Sigue la línea verde resaltada en el mapa.",
    },
    {
      kind: "follow",
      title: "2 · Continúa por la ruta",
      description: `${formatDistance(routePath.distanceMeters)} · ${formatDuration(routePath.estimatedDurationSeconds)} aprox.`,
    },
    {
      kind: "arrive",
      title: `3 · Llega a ${destination.label}`,
      description: destination.address,
    },
    ...cautions,
  ];
}

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase("es") + text.slice(1);
}
