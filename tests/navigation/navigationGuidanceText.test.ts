import { describe, expect, it } from "vitest";
import {
  describeCardinal,
  describeGuidanceEvent,
  describeManeuverAction,
  describeNextStep,
  describeRelativeDirection,
  spokenDistance,
  vibrationFor,
} from "@/modules/navigation/presentation/utils/navigationGuidanceText";
import { describeDestinationDirection } from "@/modules/navigation/presentation/utils/arrivalDirection";
import { GuidanceEvent } from "@/modules/navigation/domain/services/NavigationGuide";
import { createManeuver, pointAt } from "../support/fixtures";

describe("relative and cardinal directions", (): void => {
  it.each([
    [12, "de frente"],
    [3, "a tu derecha"],
    [6, "detrás de ti"],
    [9, "a tu izquierda"],
    [11, "de frente, un poco a la izquierda"],
  ])("describes %s o'clock as %s", (hour: number, words: string): void => {
    expect(describeRelativeDirection(hour)).toBe(words);
  });

  it("falls back to straight ahead for an impossible hour", (): void => {
    expect(describeRelativeDirection(13)).toBe("de frente");
  });

  it.each([
    [0, "hacia el norte"],
    [44, "hacia el noreste"],
    [90, "hacia el este"],
    [180, "hacia el sur"],
    [270, "hacia el oeste"],
    [350, "hacia el norte"],
  ])("describes a bearing of %s° as %s", (bearing: number, words: string): void => {
    expect(describeCardinal(bearing)).toBe(words);
  });
});

describe("describeManeuverAction", (): void => {
  it("names the street of a turn", (): void => {
    expect(describeManeuverAction(createManeuver({ direction: "left", streetName: "Calle Triana" }))).toBe(
      "gira a la izquierda por Calle Triana",
    );
  });

  it("describes the kind of path when the street has no name", (): void => {
    expect(describeManeuverAction(createManeuver({ direction: "right", pathType: "sidewalk" }))).toBe(
      "gira a la derecha por la acera",
    );
    expect(describeManeuverAction(createManeuver({ type: "continue", direction: "straight", pathType: "footway" }))).toBe(
      "sigue recto por el camino peatonal",
    );
    expect(describeManeuverAction(createManeuver({ direction: "u_turn", pathType: "service" }))).toBe("da media vuelta");
  });

  it("describes crossings according to what OpenStreetMap knows", (): void => {
    const cross = (hasSignals: boolean | null, hasSoundSignal: boolean | null): string =>
      describeManeuverAction(createManeuver({
        type: "cross",
        direction: "straight",
        crossing: { hasSignals, hasSoundSignal, hasTactilePaving: null },
      }));
    expect(cross(null, null)).toBe("cruza por el paso de peatones");
    expect(cross(false, null)).toBe("cruza por el paso de peatones sin semáforo, con cuidado");
    expect(cross(true, false)).toBe("cruza por el paso de peatones con semáforo");
    expect(cross(true, true)).toBe("cruza por el paso de peatones con semáforo y señal acústica");
  });

  it("joins a turn with the crossing that follows it", (): void => {
    expect(describeManeuverAction(createManeuver({ type: "cross", direction: "left", crossing: null }))).toBe(
      "gira a la izquierda y cruza por el paso de peatones",
    );
  });

  it("counts the steps when known", (): void => {
    expect(describeManeuverAction(createManeuver({ type: "steps", direction: "straight", stepCount: 12 }))).toBe(
      "toma las escaleras, 12 escalones",
    );
    expect(describeManeuverAction(createManeuver({ type: "steps", direction: "straight", stepCount: null }))).toBe(
      "toma las escaleras",
    );
  });

  it("announces the arrival", (): void => {
    expect(describeManeuverAction(createManeuver({ type: "arrive" }))).toBe("llegarás a tu destino");
  });
});

describe("describeNextStep", (): void => {
  const turn = createManeuver({ direction: "right", streetName: "Calle Mayor" });

  it("asks to follow the line when there is no maneuver", (): void => {
    expect(describeNextStep(null, null)).toBe("Sigue la ruta resaltada");
  });

  it("gives the distance when the maneuver is still ahead", (): void => {
    expect(describeNextStep(turn, 80)).toBe("En 80 m, gira a la derecha por Calle Mayor");
  });

  it("gives only the capitalised action when the maneuver is close", (): void => {
    expect(describeNextStep(turn, 10)).toBe("Gira a la derecha por Calle Mayor");
    expect(describeNextStep(turn, null)).toBe("Gira a la derecha por Calle Mayor");
  });
});

describe("describeGuidanceEvent", (): void => {
  const turn = createManeuver({ direction: "right", streetName: "Calle Mayor" });

  it("describes the start and asks to turn when the route is not ahead", (): void => {
    expect(describeGuidanceEvent({ kind: "start", clockHour: 3, bearingDegrees: 90 }, "la biblioteca")).toBe(
      "Navegación iniciada hacia la biblioteca. El camino empieza a tu derecha. Gira despacio hasta tenerlo de frente.",
    );
    expect(describeGuidanceEvent({ kind: "start", clockHour: 12, bearingDegrees: 0 }, "la biblioteca")).toBe(
      "Navegación iniciada hacia la biblioteca. El camino empieza de frente.",
    );
  });

  it("uses a cardinal point at the start without a heading", (): void => {
    expect(describeGuidanceEvent({ kind: "start", clockHour: null, bearingDegrees: 180 }, "casa")).toBe(
      "Navegación iniciada hacia casa. El camino empieza hacia el sur.",
    );
  });

  it("rounds advance warnings to fixed figures", (): void => {
    expect(describeGuidanceEvent({ kind: "upcoming", maneuver: turn, distanceMeters: 35 }, "casa")).toBe(
      "En unos 40 metros, gira a la derecha por Calle Mayor.",
    );
    expect(describeGuidanceEvent({ kind: "upcoming", maneuver: turn, distanceMeters: 20 }, "casa")).toBe(
      "En unos 20 metros, gira a la derecha por Calle Mayor.",
    );
  });

  it("says when to act, or that the destination is near", (): void => {
    expect(describeGuidanceEvent({ kind: "now", maneuver: turn }, "casa")).toBe("Ahora, gira a la derecha por Calle Mayor.");
    expect(describeGuidanceEvent({ kind: "now", maneuver: createManeuver({ type: "arrive" }) }, "casa")).toBe(
      "Estás llegando a casa.",
    );
  });

  it("rounds the distance back to the route for speech", (): void => {
    expect(
      describeGuidanceEvent({ kind: "off_route", distanceMeters: 37, clockHour: 9, bearingDegrees: 270 }, "casa"),
    ).toBe("Te has salido de la ruta. El camino está a unos 35 metros, a tu izquierda. Estoy buscando otra ruta.");
    expect(
      describeGuidanceEvent({ kind: "off_route", distanceMeters: 143, clockHour: null, bearingDegrees: 0 }, "casa"),
    ).toContain("a unos 140 metros, hacia el norte");
  });

  it("describes reroutes, failures, progress and returning to the route", (): void => {
    expect(describeGuidanceEvent({ kind: "rerouted", remainingMeters: 1_234, clockHour: 12 }, "casa")).toBe(
      "He calculado una ruta nueva desde aquí. Quedan unos 1,2 kilómetros. El camino sigue de frente.",
    );
    expect(describeGuidanceEvent({ kind: "rerouted", remainingMeters: 82, clockHour: null }, "casa")).toBe(
      "He calculado una ruta nueva desde aquí. Quedan unos 80 metros.",
    );
    expect(describeGuidanceEvent({ kind: "reroute_failed" }, "casa")).toContain("No he podido calcular");
    expect(describeGuidanceEvent({ kind: "progress", remainingMeters: 400 }, "casa")).toBe(
      "Quedan unos 400 metros hasta casa.",
    );
    expect(describeGuidanceEvent({ kind: "back_on_route" }, "casa")).toBe("Has vuelto a la ruta.");
    expect(describeGuidanceEvent({ kind: "aligned" }, "casa")).toBe("Bien, ese es el camino. Empieza a caminar.");
  });
});

describe("vibrationFor", (): void => {
  it("gives distinct patterns to the events that need attention", (): void => {
    const turn = createManeuver();
    const events: GuidanceEvent[] = [
      { kind: "now", maneuver: turn },
      { kind: "off_route", distanceMeters: 40, clockHour: null, bearingDegrees: 0 },
      { kind: "upcoming", maneuver: turn, distanceMeters: 40 },
      { kind: "aligned" },
      { kind: "rerouted", remainingMeters: 100, clockHour: null },
    ];
    const patterns = events.map((event: GuidanceEvent): string => JSON.stringify(vibrationFor(event)));
    expect(new Set(patterns).size).toBe(events.length);
    expect(vibrationFor({ kind: "reroute_failed" })).toEqual(vibrationFor(events[1]!));
  });

  it("stays still for informative events", (): void => {
    expect(vibrationFor({ kind: "progress", remainingMeters: 300 })).toBeNull();
    expect(vibrationFor({ kind: "back_on_route" })).toBeNull();
    expect(vibrationFor({ kind: "start", clockHour: null, bearingDegrees: 0 })).toBeNull();
  });
});

describe("spokenDistance", (): void => {
  it.each([
    [0, "0 metros"],
    [250.4, "250 metros"],
    [999, "999 metros"],
    [1_000, "1 kilómetro"],
    [1_500, "1,5 kilómetros"],
    [2_000, "2 kilómetros"],
  ])("reads %s m as %s", (meters: number, words: string): void => {
    expect(spokenDistance(meters)).toBe(words);
  });
});

describe("describeDestinationDirection", (): void => {
  it("says where the destination is relative to the heading", (): void => {
    expect(describeDestinationDirection(pointAt(0), pointAt(0, 30), 0)).toBe("El destino está a tu derecha.");
    expect(describeDestinationDirection(pointAt(0), pointAt(30), 180)).toBe("El destino está detrás de ti.");
  });

  it("returns null without a position or a heading, or on top of the destination", (): void => {
    expect(describeDestinationDirection(null, pointAt(30), 0)).toBeNull();
    expect(describeDestinationDirection(pointAt(0), pointAt(30), null)).toBeNull();
    expect(describeDestinationDirection(pointAt(0), pointAt(1), 0)).toBeNull();
  });
});
