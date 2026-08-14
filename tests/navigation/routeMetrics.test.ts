import { describe, expect, it } from "vitest";
import {
  formatDistance,
  formatDuration,
  formatWalkingDuration,
} from "@/modules/navigation/presentation/utils/formatRouteMetrics";

describe("formatRouteMetrics", (): void => {
  it("shows short distances in metres", (): void => {
    expect(formatDistance(457.3)).toBe("457 m");
  });

  it("shows long distances in kilometres with one decimal", (): void => {
    expect(formatDistance(2_940)).toBe("2.9 km");
  });

  it("estimates the walking time at 4.5 km/h", (): void => {
    expect(formatWalkingDuration(4_500)).toBe("60 min");
  });

  it("never estimates less than one minute", (): void => {
    expect(formatWalkingDuration(10)).toBe("1 min");
  });

  it.each([
    [0, "1 min"],
    [600, "10 min"],
    [3_600, "1 h"],
    [3_900, "1 h 5 min"],
  ])("formats a duration of %s s as %s", (seconds: number, text: string): void => {
    expect(formatDuration(seconds)).toBe(text);
  });
});
