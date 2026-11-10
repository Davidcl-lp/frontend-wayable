import { UserAccessibilityProfile } from "../../domain/models/AuthenticatedUser";

export interface AccessibilityNeedsChoice {
  readonly accessibilityProfiles: readonly UserAccessibilityProfile[];
  readonly healthDataConsent: boolean;
}

export interface RegisterAccountRequest extends AccessibilityNeedsChoice {
  readonly email: string;
  readonly displayName: string;
  readonly password: string;
  readonly confirmsMinimumAge: boolean;
}

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface PasswordResetRequest {
  readonly email: string;
}

export interface NewPasswordRequest {
  readonly token: string;
  readonly password: string;
}

export interface DeleteAccountRequest {
  readonly password: string;
}
