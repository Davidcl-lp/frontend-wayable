import { RegisterAccountRequest } from "../contracts/AuthenticationRequests";
import { AuthenticationRepository } from "../repositories/AuthenticationRepository";
import { AuthenticationSession } from "../../domain/models/AuthenticationSession";

export class RegisterAccountService {
  public constructor(private readonly repository: AuthenticationRepository) {}

  public execute(request: RegisterAccountRequest): Promise<AuthenticationSession> {
    return this.repository.register(request);
  }
}
