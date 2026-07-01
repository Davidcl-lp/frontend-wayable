import { describe, expect, it } from "vitest";
import { formatDistance, walkingMinutes } from "../src/app/formatRoute";

describe("formatDistance", () => {
  it("shows meters under one kilometer", () => {
    expect(formatDistance(0.4567)).toBe("457 m");
  });

  it("shows kilometers with one decimal", () => {
    expect(formatDistance(2.858)).toBe("2.9 km");
  });
});

describe("walkingMinutes", () => {
  it("walks 4.5 km in an hour", () => {
    expect(walkingMinutes(4.5)).toBe(60);
  });

  it("never shows less than one minute", () => {
    expect(walkingMinutes(0.01)).toBe(1);
  });
});
