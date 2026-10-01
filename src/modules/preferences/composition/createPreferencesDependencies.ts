import { WelcomeVisitStore } from "../application/repositories/WelcomeVisitStore";
import { PreferencesService } from "../application/services/PreferencesService";
import { LocalStoragePreferencesRepository } from "../infrastructure/browser/LocalStoragePreferencesRepository";
import { SessionStorageWelcomeVisitStore } from "../infrastructure/browser/SessionStorageWelcomeVisitStore";

export interface PreferencesDependencies {
  readonly preferencesService: PreferencesService;
  readonly welcomeVisitStore: WelcomeVisitStore;
}

export function createPreferencesDependencies(): PreferencesDependencies {
  return {
    preferencesService: new PreferencesService(
      new LocalStoragePreferencesRepository(),
    ),
    welcomeVisitStore: new SessionStorageWelcomeVisitStore(),
  };
}
