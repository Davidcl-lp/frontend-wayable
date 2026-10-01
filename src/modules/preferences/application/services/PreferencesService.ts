import { UserPreferences } from "../../domain/models/UserPreferences";
import { PreferencesRepository } from "../repositories/PreferencesRepository";

export class PreferencesService {
  public constructor(private readonly repository: PreferencesRepository) {}

  public load(): UserPreferences {
    return this.repository.read();
  }

  public update(
    current: UserPreferences,
    change: Partial<UserPreferences>,
  ): UserPreferences {
    const next: UserPreferences = { ...current, ...change };
    this.repository.save(next);
    return next;
  }
}
