export const userAccessibilityProfiles = [
  "wheelchair",
  "reduced_mobility",
  "visual_impairment",
  "hearing_impairment",
  "cognitive_disability",
] as const;

export type UserAccessibilityProfile =
  (typeof userAccessibilityProfiles)[number];

export interface AuthenticatedUserData {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly accessibilityProfile: UserAccessibilityProfile | null;
  readonly createdAt: Date;
}

export class AuthenticatedUser {
  public readonly id: string;
  public readonly email: string;
  public readonly displayName: string;
  public readonly accessibilityProfile: UserAccessibilityProfile | null;
  public readonly createdAt: Date;

  public constructor(data: AuthenticatedUserData) {
    this.id = data.id;
    this.email = data.email;
    this.displayName = data.displayName;
    this.accessibilityProfile = data.accessibilityProfile;
    this.createdAt = data.createdAt;
  }

  public get initials(): string {
    const words = this.displayName.trim().split(/\s+/).slice(0, 2);
    return words.map((word: string): string => word.charAt(0)).join("").toUpperCase();
  }
}
