import { AuthenticationRepository } from "../repositories/AuthenticationRepository";

export class LogoutService {
  public constructor(private readonly repository: AuthenticationRepository) {}

  public execute(): Promise<void> {
    return this.repository.logout();
  }
}
