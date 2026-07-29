import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { LoginService } from "../application/services/LoginService";
import { LogoutAllSessionsService } from "../application/services/LogoutAllSessionsService";
import { LogoutService } from "../application/services/LogoutService";
import { RegisterAccountService } from "../application/services/RegisterAccountService";
import { RestoreSessionService } from "../application/services/RestoreSessionService";
import { UpdateAccessibilityProfileService } from "../application/services/UpdateAccessibilityProfileService";
import { AuthenticationResponseParser } from "../infrastructure/http/AuthenticationResponseParser";
import { HttpAuthenticationRepository } from "../infrastructure/http/HttpAuthenticationRepository";

export interface AuthenticationDependencies {
  readonly registerAccountService: RegisterAccountService;
  readonly loginService: LoginService;
  readonly restoreSessionService: RestoreSessionService;
  readonly logoutService: LogoutService;
  readonly logoutAllSessionsService: LogoutAllSessionsService;
  readonly updateAccessibilityProfileService: UpdateAccessibilityProfileService;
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
    updateAccessibilityProfileService: new UpdateAccessibilityProfileService(repository),
  };
}
