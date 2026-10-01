export interface CompassRepository {
  readonly isSupported: boolean;
  requestPermission(): Promise<boolean>;
  watchHeading(onHeading: (headingDegrees: number) => void): () => void;
}
