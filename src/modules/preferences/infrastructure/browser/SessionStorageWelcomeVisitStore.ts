import { WelcomeVisitStore } from "../../application/repositories/WelcomeVisitStore";

const storageKey = "wayable_welcome_seen";

export class SessionStorageWelcomeVisitStore implements WelcomeVisitStore {
  private memory = false;

  public hasSeen(): boolean {
    try {
      return window.sessionStorage.getItem(storageKey) === "1" || this.memory;
    } catch {
      return this.memory;
    }
  }

  public setSeen(seen: boolean): void {
    this.memory = seen;
    try {
      if (seen) window.sessionStorage.setItem(storageKey, "1");
      else window.sessionStorage.removeItem(storageKey);
    } catch {
    }
  }
}
