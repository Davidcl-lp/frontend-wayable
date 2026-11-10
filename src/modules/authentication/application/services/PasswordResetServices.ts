import {
  NewPasswordRequest,
  PasswordResetRequest,
} from "../contracts/AuthenticationRequests";
import { AuthenticationRepository } from "../repositories/AuthenticationRepository";

export class RequestPasswordResetService {
  public constructor(private readonly repository: AuthenticationRepository) {}

  public execute(request: PasswordResetRequest): Promise<void> {
    return this.repository.requestPasswordReset(request);
  }
}

export class SetNewPasswordService {
  public constructor(private readonly repository: AuthenticationRepository) {}

  public execute(request: NewPasswordRequest): Promise<void> {
    return this.repository.setNewPassword(request);
  }
}
