import { LoginRequest } from "../contracts/AuthenticationRequests";
import { AuthenticationRepository } from "../repositories/AuthenticationRepository";
import { AuthenticationSession } from "../../domain/models/AuthenticationSession";

export class LoginService {
  public constructor(private readonly repository: AuthenticationRepository) {}

  public execute(request: LoginRequest): Promise<AuthenticationSession> {
    return this.repository.login(request);
  }
}
