import { DeleteAccountRequest } from "../contracts/AuthenticationRequests";
import { AuthenticationRepository } from "../repositories/AuthenticationRepository";

export class DeleteAccountService {
  public constructor(private readonly repository: AuthenticationRepository) {}

  public execute(accessToken: string, request: DeleteAccountRequest): Promise<void> {
    return this.repository.deleteAccount(accessToken, request);
  }
}
