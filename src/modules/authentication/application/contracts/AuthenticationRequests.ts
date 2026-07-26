import { UserAccessibilityProfile } from "../../domain/models/AuthenticatedUser";

export interface RegisterAccountRequest {
  readonly email: string;
  readonly displayName: string;
  readonly password: string;
  readonly accessibilityProfile: UserAccessibilityProfile | null;
}

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}
