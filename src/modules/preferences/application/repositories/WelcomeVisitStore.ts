export interface WelcomeVisitStore {
  hasSeen(): boolean;
  setSeen(seen: boolean): void;
}
