import { describe, expect, it } from "vitest";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { pointAt } from "../support/fixtures";

describe("GeoCoordinate", (): void => {
  it("keeps latitude and longitude and exposes them as a tuple", (): void => {
    const coordinate = new GeoCoordinate(28.1, -15.43);
    expect(coordinate.toTuple()).toEqual([28.1, -15.43]);
  });

  it.each([
    [-90.0001, 0],
    [90.0001, 0],
    [Number.NaN, 0],
    [Number.POSITIVE_INFINITY, 0],
  ])("rejects the latitude %s", (latitude: number, longitude: number): void => {
    expect((): GeoCoordinate => new GeoCoordinate(latitude, longitude)).toThrow(RangeError);
  });

  it.each([
    [0, -180.0001],
    [0, 180.0001],
    [0, Number.NaN],
  ])("rejects the longitude %s", (latitude: number, longitude: number): void => {
    expect((): GeoCoordinate => new GeoCoordinate(latitude, longitude)).toThrow(RangeError);
  });

  it("accepts the exact limits of both ranges", (): void => {
    expect((): GeoCoordinate => new GeoCoordinate(-90, -180)).not.toThrow();
    expect((): GeoCoordinate => new GeoCoordinate(90, 180)).not.toThrow();
  });

  it("measures zero distance to itself", (): void => {
    const coordinate = pointAt(0);
    expect(coordinate.distanceTo(coordinate)).toBe(0);
  });

  it("measures distances with the haversine formula", (): void => {
    expect(pointAt(0).distanceTo(pointAt(100))).toBeCloseTo(100, 0);
    expect(pointAt(0).distanceTo(pointAt(0, 250))).toBeCloseTo(250, 0);
  });

  it("measures one degree of latitude as about 111 km", (): void => {
    expect(new GeoCoordinate(0, 0).distanceTo(new GeoCoordinate(1, 0))).toBeCloseTo(111_195, -1);
  });

  it("is symmetric", (): void => {
    const first = pointAt(10, 40);
    const second = pointAt(-300, 75);
    expect(first.distanceTo(second)).toBeCloseTo(second.distanceTo(first), 6);
  });
});
