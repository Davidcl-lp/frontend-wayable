import { describe, expect, it } from "vitest";
import { AuthenticationResponseParser } from "@/modules/authentication/infrastructure/http/AuthenticationResponseParser";

function userBody(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: "user-1",
    email: "persona.prueba@example.test",
    displayName: "Persona de Prueba",
    accessibilityProfile: "wheelchair",
    createdAt: "2026-04-20T09:00:00.000Z",
    ...overrides,
  };
}

function sessionBody(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    user: userBody(),
    accessToken: "header.payload.signature",
    accessTokenExpiresAt: "2026-08-04T10:15:00.000Z",
    ...overrides,
  };
}

describe("AuthenticationResponseParser", (): void => {
  const parser = new AuthenticationResponseParser();

  it("builds the session with its user and expiry", (): void => {
    const session = parser.parse(sessionBody());
    expect(session.accessToken).toBe("header.payload.signature");
    expect(session.accessTokenExpiresAt.toISOString()).toBe("2026-08-04T10:15:00.000Z");
    expect(session.user.displayName).toBe("Persona de Prueba");
    expect(session.user.accessibilityProfile).toBe("wheelchair");
    expect(session.user.createdAt.toISOString()).toBe("2026-04-20T09:00:00.000Z");
    expect(session.user.initials).toBe("PD");
  });

  it("accepts an account without an accessibility profile", (): void => {
    expect(parser.parseUser(userBody({ accessibilityProfile: null })).accessibilityProfile).toBeNull();
  });

  it.each([
    [{ accessToken: "" }],
    [{ accessTokenExpiresAt: "no es una fecha" }],
    [{ user: null }],
    [{ user: userBody({ email: 3 }) }],
    [{ user: userBody({ accessibilityProfile: "flying" }) }],
  ])("rejects the invalid session %j", (overrides: Record<string, unknown>): void => {
    expect((): unknown => parser.parse(sessionBody(overrides))).toThrow(Error);
  });
});
