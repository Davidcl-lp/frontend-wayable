"use client";

import { createContext } from "react";
import {
  LoginRequest,
  RegisterAccountRequest,
} from "../../application/contracts/AuthenticationRequests";
import {
  AuthenticatedUser,
  UserAccessibilityProfile,
} from "../../domain/models/AuthenticatedUser";

export type AuthenticationStatus =
  | "restoring"
  | "authenticated"
  | "unauthenticated";
export type AuthenticationAction =
  | "register"
  | "login"
  | "logout"
  | "logout-all"
  | "update-needs";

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
  updateAccessibilityProfile(accessibilityProfile: UserAccessibilityProfile | null): Promise<void>;
  clearError(): void;
}

export const AuthenticationContext = createContext<
  AuthenticationContextValue | undefined
>(undefined);
