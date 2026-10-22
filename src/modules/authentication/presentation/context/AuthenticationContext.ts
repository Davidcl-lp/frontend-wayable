"use client";

import { createContext } from "react";
import {
  AccessibilityNeedsChoice,
  DeleteAccountRequest,
  LoginRequest,
  NewPasswordRequest,
  PasswordResetRequest,
  RegisterAccountRequest,
} from "../../application/contracts/AuthenticationRequests";
import { AuthenticatedUser } from "../../domain/models/AuthenticatedUser";

export type AuthenticationStatus =
  | "restoring"
  | "authenticated"
  | "unauthenticated";
export type AuthenticationAction =
  | "register"
  | "login"
  | "logout"
  | "logout-all"
  | "update-needs"
  | "delete-account"
  | "request-password-reset"
  | "set-new-password";

export interface AuthenticationContextValue {
  readonly status: AuthenticationStatus;
  readonly user: AuthenticatedUser | null;
  readonly accessToken: string | null;
  readonly pendingAction: AuthenticationAction | null;
  readonly errorMessage: string | null;
  register(request: RegisterAccountRequest): Promise<void>;
  login(request: LoginRequest): Promise<void>;
  logout(): Promise<void>;
  logoutAll(): Promise<void>;
  updateAccessibilityProfiles(choice: AccessibilityNeedsChoice): Promise<void>;
  requestPasswordReset(request: PasswordResetRequest): Promise<void>;
  setNewPassword(request: NewPasswordRequest): Promise<void>;
  deleteAccount(request: DeleteAccountRequest): Promise<void>;
  clearError(): void;
}

export const AuthenticationContext = createContext<
  AuthenticationContextValue | undefined
>(undefined);
