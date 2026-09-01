import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  asksForClearWidth,
  buildObstacleRequest,
  clearReportDraft,
  createInitialDetails,
  getClearWidthLabel,
  getClearWidthOptions,
  getKerbHeightLabel,
  isContextComplete,
  isImpactComplete,
  ObstacleReportDraft,
  readReportDraft,
  ReportDetails,
  saveReportDraft,
  toLocalDateTimeInput,
} from "@/modules/community/presentation/obstacleReportDraft";
import { ObstacleLocationCandidate } from "@/modules/community/domain/models/CommunityModels";
import { pointAt } from "../support/fixtures";

const now = new Date(2026, 11, 14, 10, 30);

const candidate: ObstacleLocationCandidate = {
  osmWayId: "way-1",
  segmentStartNodeId: "node-1",
  segmentEndNodeId: "node-2",
  snappedCoordinate: pointAt(2),
  distanceMeters: 2,
  pathName: "Calle Mayor",
};

function details(overrides: Partial<ReportDetails> = {}): ReportDetails {
  return { ...createInitialDetails(now), description: "Andamio en la acera", ...overrides };
}

function draft(overrides: Partial<ObstacleReportDraft> = {}): ObstacleReportDraft {
  return { step: 2, coordinate: pointAt(0), candidate, details: details(), ...overrides };
}

describe("report questions", (): void => {
  it("starts with every impact answer unknown and the current local time", (): void => {
    const initial = createInitialDetails(now);
    expect(initial.blocksPassage).toBe("unknown");
    expect(initial.permanence).toBe("unknown");
    expect(initial.observedAt).toBe("2026-12-14T10:30");
  });

  it("asks for the clear width of narrow passages and of passages that leave room", (): void => {
    expect(asksForClearWidth(details({ type: "narrow_passage" }))).toBe(true);
    expect(asksForClearWidth(details({ blocksPassage: "no" }))).toBe(true);
    expect(asksForClearWidth(details({ blocksPassage: "yes" }))).toBe(false);
  });

  it("does not let narrow passages answer an unknown width", (): void => {
    expect(getClearWidthOptions("narrow_passage").some((option): boolean => option.value === "unknown")).toBe(false);
    expect(getClearWidthOptions("blocked_passage").some((option): boolean => option.value === "unknown")).toBe(true);
  });

  it.each([
    ["narrow passage without width", { type: "narrow_passage", clearWidth: "unknown" }, false],
    ["narrow passage with width", { type: "narrow_passage", clearWidth: "under_60" }, true],
    ["raised kerb without height", { type: "raised_kerb", kerbHeight: "unknown" }, false],
    ["steps without count", { type: "unexpected_steps", stepCount: "" }, false],
    ["steps with zero", { type: "unexpected_steps", stepCount: "0" }, false],
    ["steps with count", { type: "unexpected_steps", stepCount: "3" }, true],
    ["blocked passage", { type: "blocked_passage" }, true],
  ] as const)("impact of %s is complete: %s", (_case, override, expected): void => {
    expect(isImpactComplete(details(override))).toBe(expected);
  });

  it("requires a description, a valid date and an end date for temporary obstacles", (): void => {
    expect(isContextComplete(details())).toBe(true);
    expect(isContextComplete(details({ description: "  ab  " }))).toBe(false);
    expect(isContextComplete(details({ observedAt: "not a date" }))).toBe(false);
    expect(isContextComplete(details({ permanence: "temporary" }))).toBe(false);
    expect(isContextComplete(details({ permanence: "temporary", expectedEndDate: "2026-12-31" }))).toBe(true);
  });

  it("labels the chosen ranges only when they apply", (): void => {
    expect(getClearWidthLabel(details({ type: "narrow_passage", clearWidth: "from_60_to_90" }))).toBe("60–90 cm");
    expect(getClearWidthLabel(details({ blocksPassage: "yes", clearWidth: "from_60_to_90" }))).toBeNull();
    expect(getKerbHeightLabel(details({ type: "raised_kerb", kerbHeight: "over_7" }))).toBe("Más de 7 cm");
    expect(getKerbHeightLabel(details({ type: "blocked_passage", kerbHeight: "over_7" }))).toBeNull();
  });
});

describe("buildObstacleRequest", (): void => {
  it("needs a location on the street network", (): void => {
    expect(buildObstacleRequest(draft({ candidate: null }))).toBeNull();
  });

  it("omits every unknown measurement and treats unknown blocking as blocking", (): void => {
    const request = buildObstacleRequest(draft());
    expect(request).not.toBeNull();
    expect(request?.blocksPassage).toBe(true);
    expect(request?.description).toBe("Andamio en la acera");
    expect(request).not.toHaveProperty("canBeBypassed");
    expect(request).not.toHaveProperty("minimumClearWidthCentimeters");
    expect(request).not.toHaveProperty("locationAccuracyMeters");
    expect(request).not.toHaveProperty("expectedEndAt");
    expect(request?.affectedRadiusMeters).toBe(3);
  });

  it("stores the narrowest width of the chosen range", (): void => {
    const request = buildObstacleRequest(draft({
      accuracyMeters: 8,
      details: details({ type: "narrow_passage", clearWidth: "from_60_to_90", canBeBypassed: "no" }),
    }));
    expect(request?.minimumClearWidthCentimeters).toBe(60);
    expect(request?.canBeBypassed).toBe(false);
    expect(request?.locationAccuracyMeters).toBe(8);
  });

  it("stores the highest kerb of the chosen range", (): void => {
    expect(buildObstacleRequest(draft({ details: details({ type: "raised_kerb", kerbHeight: "from_3_to_7" }) }))
      ?.verticalBarrierHeightCentimeters).toBe(7);
  });

  it("sends steps rounded, with ramp and handrail only when confirmed", (): void => {
    const request = buildObstacleRequest(draft({
      details: details({ type: "unexpected_steps", stepCount: "2.6", hasRamp: "unknown", hasHandrail: "yes" }),
    }));
    expect(request?.stepCount).toBe(3);
    expect(request?.hasRamp).toBe(false);
    expect(request?.hasHandrail).toBe(true);
  });

  it("sends the damaged length only for damaged surfaces", (): void => {
    expect(buildObstacleRequest(draft({ details: details({ type: "damaged_surface", affectedLengthMeters: "12" }) }))
      ?.affectedLengthMeters).toBe(12);
    expect(buildObstacleRequest(draft({ details: details({ type: "damaged_surface", affectedLengthMeters: "abc" }) })))
      .not.toHaveProperty("affectedLengthMeters");
    expect(buildObstacleRequest(draft({ details: details({ affectedLengthMeters: "12" }) })))
      .not.toHaveProperty("affectedLengthMeters");
  });

  it("ends temporary obstacles at the end of the chosen local day", (): void => {
    const request = buildObstacleRequest(draft({
      details: details({ permanence: "temporary", expectedEndDate: "2026-12-31" }),
    }));
    expect(request?.expectedEndAt).toEqual(new Date(2026, 11, 31, 23, 59, 59));
  });

  it("trims the description and keeps the observation time", (): void => {
    const request = buildObstacleRequest(draft({ details: details({ description: "  Obra  " }) }));
    expect(request?.description).toBe("Obra");
    expect(request?.observedAt).toEqual(new Date(2026, 11, 14, 10, 30));
  });
});

describe("toLocalDateTimeInput", (): void => {
  it("formats the local time for a datetime-local input", (): void => {
    expect(toLocalDateTimeInput(new Date(2026, 0, 2, 3, 4, 59))).toBe("2026-01-02T03:04");
  });
});

describe("draft storage on the device", (): void => {
  let storage: Map<string, string>;

  beforeEach((): void => {
    storage = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string): string | null => storage.get(key) ?? null,
        setItem: (key: string, value: string): void => {
          storage.set(key, value);
        },
        removeItem: (key: string): void => {
          storage.delete(key);
        },
      },
    });
  });

  afterEach((): void => {
    vi.unstubAllGlobals();
  });

  it("restores a saved draft with its candidate and answers", (): void => {
    saveReportDraft(draft({ accuracyMeters: 6, details: details({ type: "raised_kerb", kerbHeight: "up_to_3" }) }));
    const restored = readReportDraft(now);
    expect(restored?.step).toBe(2);
    expect(restored?.accuracyMeters).toBe(6);
    expect(restored?.candidate?.pathName).toBe("Calle Mayor");
    expect(restored?.candidate?.snappedCoordinate.latitude).toBeCloseTo(candidate.snappedCoordinate.latitude, 10);
    expect(restored?.details.kerbHeight).toBe("up_to_3");
  });

  it("returns null when nothing was saved or after clearing", (): void => {
    expect(readReportDraft(now)).toBeNull();
    saveReportDraft(draft());
    clearReportDraft();
    expect(readReportDraft(now)).toBeNull();
  });

  it("ignores corrupt or tampered storage", (): void => {
    storage.set("wayable.community-obstacle-draft.v2", "{not json");
    expect(readReportDraft(now)).toBeNull();
    storage.set("wayable.community-obstacle-draft.v2", JSON.stringify({ latitude: 200, longitude: 0 }));
    expect(readReportDraft(now)).toBeNull();
  });

  it("goes back to the first step when the saved location is invalid", (): void => {
    storage.set("wayable.community-obstacle-draft.v2", JSON.stringify({
      step: 3,
      latitude: 28.1,
      longitude: -15.4,
      candidate: { osmWayId: 1 },
      details: null,
    }));
    const restored = readReportDraft(now);
    expect(restored?.step).toBe(0);
    expect(restored?.candidate).toBeNull();
    expect(restored?.details.observedAt).toBe("2026-12-14T10:30");
  });

  it("clamps the step and replaces unknown answers with defaults", (): void => {
    storage.set("wayable.community-obstacle-draft.v2", JSON.stringify({
      step: 99,
      latitude: 28.1,
      longitude: -15.4,
      candidate: {
        osmWayId: "way-1",
        segmentStartNodeId: "node-1",
        segmentEndNodeId: "node-2",
        snappedLatitude: 28.1,
        snappedLongitude: -15.4,
        distanceMeters: 1,
      },
      details: { type: "volcano", blocksPassage: "maybe", description: "x".repeat(800) },
    }));
    const restored = readReportDraft(now);
    expect(restored?.step).toBe(4);
    expect(restored?.details.type).toBe("blocked_passage");
    expect(restored?.details.blocksPassage).toBe("unknown");
    expect(restored?.details.description).toHaveLength(500);
  });

  it("does not fail when storage is blocked", (): void => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (): never => {
          throw new Error("blocked");
        },
        setItem: (): never => {
          throw new Error("quota");
        },
        removeItem: (): never => {
          throw new Error("blocked");
        },
      },
    });
    expect((): void => saveReportDraft(draft())).not.toThrow();
    expect((): void => clearReportDraft()).not.toThrow();
    expect(readReportDraft(now)).toBeNull();
  });
});
