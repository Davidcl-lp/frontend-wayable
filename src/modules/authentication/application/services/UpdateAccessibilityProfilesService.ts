import { AccessibilityNeedsChoice } from "../contracts/AuthenticationRequests";
import { AuthenticatedUser } from "../../domain/models/AuthenticatedUser";
import { AuthenticationRepository } from "../repositories/AuthenticationRepository";

export class UpdateAccessibilityProfilesService {
  public constructor(private readonly repository: AuthenticationRepository) {}

  public execute(
    accessToken: string,
    choice: AccessibilityNeedsChoice,
  ): Promise<AuthenticatedUser> {
    return this.repository.updateAccessibilityProfiles(accessToken, choice);
  }
}
