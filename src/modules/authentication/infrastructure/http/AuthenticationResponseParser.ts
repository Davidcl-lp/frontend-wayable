import { AuthenticationSession } from "../../domain/models/AuthenticationSession";
import {
  AuthenticatedUser,
  UserAccessibilityProfile,
  userAccessibilityProfiles,
} from "../../domain/models/AuthenticatedUser";

type UnknownRecord = Record<string, unknown>;

export class AuthenticationResponseParser {
  public parse(value: unknown): AuthenticationSession {
    const response = this.requireRecord(value, "authentication response");
    const userData: unknown = response.user;

    return new AuthenticationSession({
      user: this.parseUser(userData),
      accessToken: this.requireString(response.accessToken, "accessToken"),
      accessTokenExpiresAt: this.requireDate(
        response.accessTokenExpiresAt,
        "accessTokenExpiresAt",
      ),
    });
  }

  private requireRecord(value: unknown, fieldName: string): UnknownRecord {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new Error(`Invalid ${fieldName}.`);
    }

    return value as UnknownRecord;
  }

  private requireString(value: unknown, fieldName: string): string {
    if (typeof value !== "string" || value.length === 0) {
      throw new Error(`Invalid ${fieldName}.`);
    }

    return value;
  }

  private requireDate(value: unknown, fieldName: string): Date {
    const date = new Date(this.requireString(value, fieldName));
    if (Number.isNaN(date.getTime())) {
      throw new Error(`Invalid ${fieldName}.`);
    }

    return date;
  }

  public parseUser(value: unknown): AuthenticatedUser {
    const userData = this.requireRecord(value, "user");
    return new AuthenticatedUser({
      id: this.requireString(userData.id, "user.id"),
      email: this.requireString(userData.email, "user.email"),
      displayName: this.requireString(userData.displayName, "user.displayName"),
      accessibilityProfile: this.requireAccessibilityProfile(
        userData.accessibilityProfile,
      ),
      createdAt: this.requireDate(userData.createdAt, "user.createdAt"),
    });
  }

  private requireAccessibilityProfile(value: unknown): UserAccessibilityProfile | null {
    if (value === null || value === undefined) {
      return null;
    }

    const profile = userAccessibilityProfiles.find(
      (knownProfile: UserAccessibilityProfile): boolean => knownProfile === value,
    );
    if (profile === undefined) {
      throw new Error("Invalid user.accessibilityProfile.");
    }

    return profile;
  }
}
