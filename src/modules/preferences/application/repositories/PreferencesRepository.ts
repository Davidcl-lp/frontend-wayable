import { UserPreferences } from "../../domain/models/UserPreferences";

export interface PreferencesRepository {
  read(): UserPreferences;
  save(preferences: UserPreferences): void;
}
