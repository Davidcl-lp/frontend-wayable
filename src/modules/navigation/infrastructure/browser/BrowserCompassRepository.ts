import { CompassRepository } from "../../application/repositories/CompassRepository";

interface SafariOrientationEvent extends DeviceOrientationEvent {
  readonly webkitCompassHeading?: number;
}

interface PermissionCapableOrientationEvent {
  requestPermission?: () => Promise<"granted" | "denied">;
}

const smoothing = 0.25;
const minimumChangeDegrees = 4;

export class BrowserCompassRepository implements CompassRepository {
  private permissionGranted = false;

  public get isSupported(): boolean {
    return typeof window !== "undefined" && "DeviceOrientationEvent" in window;
  }

  public async requestPermission(): Promise<boolean> {
    if (!this.isSupported) return false;
    const constructor = window.DeviceOrientationEvent as unknown as PermissionCapableOrientationEvent;
    if (typeof constructor.requestPermission !== "function") {
      this.permissionGranted = true;
      return true;
    }
    if (this.permissionGranted) return true;
    try {
      this.permissionGranted = (await constructor.requestPermission()) === "granted";
    } catch {
      this.permissionGranted = false;
    }
    return this.permissionGranted;
  }

  public watchHeading(onHeading: (headingDegrees: number) => void): () => void {
    if (!this.isSupported) return (): void => undefined;
    let smoothed: number | null = null;
    let lastReported: number | null = null;

    const handle = (event: Event): void => {
      const raw = readHeading(event as SafariOrientationEvent);
      if (raw === null) return;
      smoothed = smoothed === null ? raw : blendAngles(smoothed, raw, smoothing);
      if (lastReported === null || Math.abs(angularDifference(smoothed, lastReported)) >= minimumChangeDegrees) {
        lastReported = smoothed;
        onHeading(Math.round(smoothed));
      }
    };

    const absoluteEvent = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    window.addEventListener(absoluteEvent, handle);
    return (): void => window.removeEventListener(absoluteEvent, handle);
  }
}

function readHeading(event: SafariOrientationEvent): number | null {
  let heading: number | null = null;
  if (typeof event.webkitCompassHeading === "number" && Number.isFinite(event.webkitCompassHeading)) {
    heading = event.webkitCompassHeading;
  } else if (event.absolute && typeof event.alpha === "number") {
    heading = 360 - event.alpha;
  }
  if (heading === null) return null;
  const screenAngle = typeof screen !== "undefined" ? (screen.orientation?.angle ?? 0) : 0;
  return (((heading + screenAngle) % 360) + 360) % 360;
}

function angularDifference(first: number, second: number): number {
  return ((first - second + 540) % 360) - 180;
}

function blendAngles(current: number, next: number, weight: number): number {
  return (((current + angularDifference(next, current) * weight) % 360) + 360) % 360;
}
