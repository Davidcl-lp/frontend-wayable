import { AuthenticationRepository } from "../repositories/AuthenticationRepository";
import { AuthenticationSession } from "../../domain/models/AuthenticationSession";

export class RestoreSessionService {
  public constructor(private readonly repository: AuthenticationRepository) {}

  public execute(): Promise<AuthenticationSession> {
    return this.repository.refresh();
  }
}
