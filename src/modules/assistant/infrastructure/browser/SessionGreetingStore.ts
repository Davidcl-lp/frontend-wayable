import { GreetingStore } from "../../application/repositories/GreetingStore";

const storageKey = "wayable_assistant_greeted";

export class SessionGreetingStore implements GreetingStore {
  private memory = false;

  public hasGreeted(): boolean {
    try {
      return this.memory || window.sessionStorage.getItem(storageKey) === "1";
    } catch {
      return this.memory;
    }
  }

  public markGreeted(): void {
    this.memory = true;
    try {
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
    }
  }
}
