import { AuthenticationRepository } from "../repositories/AuthenticationRepository";

export class LogoutAllSessionsService {
  public constructor(private readonly repository: AuthenticationRepository) {}

  public execute(accessToken: string): Promise<void> {
    return this.repository.logoutAll(accessToken);
  }
}
