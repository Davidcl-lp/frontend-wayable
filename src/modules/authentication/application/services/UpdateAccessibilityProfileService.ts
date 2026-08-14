import {
  AuthenticatedUser,
  UserAccessibilityProfile,
} from "../../domain/models/AuthenticatedUser";
import { AuthenticationRepository } from "../repositories/AuthenticationRepository";

export class UpdateAccessibilityProfileService {
  public constructor(private readonly repository: AuthenticationRepository) {}

  public execute(
    accessToken: string,
    accessibilityProfile: UserAccessibilityProfile | null,
  ): Promise<AuthenticatedUser> {
    return this.repository.updateAccessibilityProfile(accessToken, accessibilityProfile);
  }
}
