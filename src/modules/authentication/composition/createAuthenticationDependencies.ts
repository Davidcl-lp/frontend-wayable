import { publicEnvironment } from "@/shared/config/publicEnvironment";
import {
  RequestPasswordResetService,
  SetNewPasswordService,
} from "../application/services/PasswordResetServices";
import { DeleteAccountService } from "../application/services/DeleteAccountService";
import { LoginService } from "../application/services/LoginService";
import { LogoutAllSessionsService } from "../application/services/LogoutAllSessionsService";
import { LogoutService } from "../application/services/LogoutService";
import { RegisterAccountService } from "../application/services/RegisterAccountService";
import { RestoreSessionService } from "../application/services/RestoreSessionService";
import { UpdateAccessibilityProfilesService } from "../application/services/UpdateAccessibilityProfilesService";
import { AuthenticationResponseParser } from "../infrastructure/http/AuthenticationResponseParser";
import { HttpAuthenticationRepository } from "../infrastructure/http/HttpAuthenticationRepository";

export interface AuthenticationDependencies {
  readonly registerAccountService: RegisterAccountService;
  readonly loginService: LoginService;
  readonly restoreSessionService: RestoreSessionService;
  readonly logoutService: LogoutService;
  readonly logoutAllSessionsService: LogoutAllSessionsService;
  readonly updateAccessibilityProfilesService: UpdateAccessibilityProfilesService;
  readonly deleteAccountService: DeleteAccountService;
  readonly requestPasswordResetService: RequestPasswordResetService;
  readonly setNewPasswordService: SetNewPasswordService;
}

export function createAuthenticationDependencies(): AuthenticationDependencies {
  const repository = new HttpAuthenticationRepository(
    publicEnvironment.apiBaseUrl,
    new AuthenticationResponseParser(),
  );

  return {
    registerAccountService: new RegisterAccountService(repository),
    loginService: new LoginService(repository),
    restoreSessionService: new RestoreSessionService(repository),
    logoutService: new LogoutService(repository),
    logoutAllSessionsService: new LogoutAllSessionsService(repository),
    updateAccessibilityProfilesService: new UpdateAccessibilityProfilesService(repository),
    deleteAccountService: new DeleteAccountService(repository),
    requestPasswordResetService: new RequestPasswordResetService(repository),
    setNewPasswordService: new SetNewPasswordService(repository),
  };
}
