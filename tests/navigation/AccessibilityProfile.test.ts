import { describe, expect, it } from "vitest";
import {
  accessibilityProfileOptions,
  accessibilityProfileTypes,
  AccessibilityProfileType,
  describeAccessibilityProfiles,
  getAccessibilityProfileOption,
  normalizeAccessibilityProfiles,
} from "@/modules/navigation/domain/models/AccessibilityProfile";

describe("accessibility profiles", (): void => {
  it("offers one option per profile, in the canonical order", (): void => {
    expect(accessibilityProfileOptions.map((option): AccessibilityProfileType => option.value)).toEqual([
      ...accessibilityProfileTypes,
    ]);
  });

  it("finds the option of a profile", (): void => {
    expect(getAccessibilityProfileOption("wheelchair").label).toBe("Silla de ruedas");
    expect(getAccessibilityProfileOption("visual_impairment").label).toBe("Discapacidad visual");
  });

  it("throws on an unknown profile", (): void => {
    expect((): unknown => getAccessibilityProfileOption("flying" as AccessibilityProfileType)).toThrow(RangeError);
  });

  it("keeps known profiles once each, in canonical order", (): void => {
    expect(
      normalizeAccessibilityProfiles(["hearing_impairment", "wheelchair", "hearing_impairment"]),
    ).toEqual(["wheelchair", "hearing_impairment"]);
  });

  it("drops unknown and non-string values", (): void => {
    expect(normalizeAccessibilityProfiles(["admin", 3, null, "reduced_mobility"])).toEqual(["reduced_mobility"]);
    expect(normalizeAccessibilityProfiles([])).toEqual([]);
  });

  it("describes combined needs with their labels", (): void => {
    expect(describeAccessibilityProfiles(["wheelchair", "hearing_impairment"])).toBe(
      "Silla de ruedas + Discapacidad auditiva",
    );
    expect(describeAccessibilityProfiles([])).toBe("");
  });
});
