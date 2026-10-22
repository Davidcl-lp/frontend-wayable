import {
  AccessibilityNeedsChoice,
  DeleteAccountRequest,
  LoginRequest,
  NewPasswordRequest,
  PasswordResetRequest,
  RegisterAccountRequest,
} from "../contracts/AuthenticationRequests";
import { AuthenticatedUser } from "../../domain/models/AuthenticatedUser";
import { AuthenticationSession } from "../../domain/models/AuthenticationSession";

export interface AuthenticationRepository {
  register(request: RegisterAccountRequest): Promise<AuthenticationSession>;
  login(request: LoginRequest): Promise<AuthenticationSession>;
  refresh(): Promise<AuthenticationSession>;
  logout(): Promise<void>;
  logoutAll(accessToken: string): Promise<void>;
  updateAccessibilityProfiles(
    accessToken: string,
    choice: AccessibilityNeedsChoice,
  ): Promise<AuthenticatedUser>;
  requestPasswordReset(request: PasswordResetRequest): Promise<void>;
  setNewPassword(request: NewPasswordRequest): Promise<void>;
  deleteAccount(accessToken: string, request: DeleteAccountRequest): Promise<void>;
}
