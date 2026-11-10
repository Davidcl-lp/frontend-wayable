import { describe, expect, it } from "vitest";
import { AuthenticationResponseParser } from "@/modules/authentication/infrastructure/http/AuthenticationResponseParser";
import { AuthenticatedUser } from "@/modules/authentication/domain/models/AuthenticatedUser";

function userBody(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: "user-1",
    email: "persona.prueba@example.test",
    displayName: "Persona de Prueba",
    accessibilityProfiles: ["wheelchair"],
    healthDataConsentGrantedAt: "2026-10-03T18:00:00.000Z",
    createdAt: "2026-10-01T09:00:00.000Z",
    ...overrides,
  };
}

function sessionBody(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    user: userBody(),
    accessToken: "header.payload.signature",
    accessTokenExpiresAt: "2026-12-14T10:15:00.000Z",
    ...overrides,
  };
}

describe("AuthenticationResponseParser", (): void => {
  const parser = new AuthenticationResponseParser();

  it("builds the session with its user and expiry", (): void => {
    const session = parser.parse(sessionBody());
    expect(session.accessToken).toBe("header.payload.signature");
    expect(session.accessTokenExpiresAt.toISOString()).toBe("2026-12-14T10:15:00.000Z");
    expect(session.user.email).toBe("persona.prueba@example.test");
    expect(session.user.healthDataConsentGrantedAt?.toISOString()).toBe("2026-10-03T18:00:00.000Z");
  });

  it("accepts an account without stored needs or consent", (): void => {
    const user = parser.parseUser(userBody({ accessibilityProfiles: [], healthDataConsentGrantedAt: null }));
    expect(user.storesAccessibilityNeeds).toBe(false);
    expect(user.healthDataConsentGrantedAt).toBeNull();
    expect(parser.parseUser(userBody({ healthDataConsentGrantedAt: undefined })).healthDataConsentGrantedAt).toBeNull();
  });

  it.each([
    ["is null", null],
    ["is an array", []],
    ["has an empty token", sessionBody({ accessToken: "" })],
    ["has no token", sessionBody({ accessToken: undefined })],
    ["has an invalid expiry", sessionBody({ accessTokenExpiresAt: "tomorrow" })],
    ["has no user", sessionBody({ user: null })],
  ])("rejects a session that %s", (_case: string, body: unknown): void => {
    expect((): unknown => parser.parse(body)).toThrow(/^Invalid /);
  });

  it.each([
    ["an empty id", { id: "" }],
    ["a numeric email", { email: 5 }],
    ["an unknown profile", { accessibilityProfiles: ["admin"] }],
    ["profiles that are not a list", { accessibilityProfiles: "wheelchair" }],
    ["an invalid consent date", { healthDataConsentGrantedAt: "yesterday" }],
    ["no creation date", { createdAt: undefined }],
  ])("rejects a user with %s", (_case: string, override: Record<string, unknown>): void => {
    expect((): unknown => parser.parseUser(userBody(override))).toThrow(/^Invalid user\./);
  });
});

describe("AuthenticatedUser", (): void => {
  function user(displayName: string): AuthenticatedUser {
    return new AuthenticatedUser({
      id: "user-1",
      email: "a@example.test",
      displayName,
      accessibilityProfiles: ["wheelchair"],
      healthDataConsentGrantedAt: null,
      createdAt: new Date(0),
    });
  }

  it.each([
    ["Persona de Prueba", "PD"],
    ["  ana   lópez  ", "AL"],
    ["Pío", "P"],
  ])("derives the initials of %s", (displayName: string, initials: string): void => {
    expect(user(displayName).initials).toBe(initials);
  });

  it("knows when the account stores accessibility needs", (): void => {
    expect(user("A").storesAccessibilityNeeds).toBe(true);
  });
});
