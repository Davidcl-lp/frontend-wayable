import { describe, expect, it } from "vitest";
import {
  accessibilityProfileOptions,
  accessibilityProfileTypes,
  AccessibilityProfileType,
  getAccessibilityProfileOption,
} from "@/modules/navigation/domain/models/AccessibilityProfile";

describe("AccessibilityProfile", (): void => {
  it("has one option for every profile", (): void => {
    expect(accessibilityProfileOptions.map((option) => option.value)).toEqual([...accessibilityProfileTypes]);
  });

  it("finds the option of a profile", (): void => {
    expect(getAccessibilityProfileOption("wheelchair").label).toBe("Silla de ruedas");
  });

  it("rejects an unknown profile", (): void => {
    expect((): unknown => getAccessibilityProfileOption("flying" as AccessibilityProfileType)).toThrow(RangeError);
  });
});
