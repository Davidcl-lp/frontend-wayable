import { GeolocationRepository } from "../../application/repositories/GeolocationRepository";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";

export class BrowserGeolocationRepository implements GeolocationRepository {
  public async getCurrentCoordinate(): Promise<GeoCoordinate> {
    if (!("geolocation" in navigator)) {
      throw new Error("Este navegador no permite obtener tu ubicación.");
    }

    return new Promise<GeoCoordinate>(
      (
        resolve: (coordinate: GeoCoordinate) => void,
        reject: (reason: Error) => void,
      ): void => {
        navigator.geolocation.getCurrentPosition(
          (position: GeolocationPosition): void => {
            resolve(
              new GeoCoordinate(
                position.coords.latitude,
                position.coords.longitude,
              ),
            );
          },
          (error: GeolocationPositionError): void => {
            reject(new Error(this.getErrorMessage(error)));
          },
          {
            enableHighAccuracy: true,
            timeout: 10_000,
            maximumAge: 30_000,
          },
        );
      },
    );
  }

  public watchCoordinate(
    onCoordinateChange: (coordinate: GeoCoordinate) => void,
    onError: (error: Error) => void,
  ): () => void {
    if (!("geolocation" in navigator)) {
      onError(new Error("Este navegador no permite obtener tu ubicación."));
      return (): void => undefined;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position: GeolocationPosition): void => {
        onCoordinateChange(
          new GeoCoordinate(
            position.coords.latitude,
            position.coords.longitude,
          ),
        );
      },
      (error: GeolocationPositionError): void => {
        onError(new Error(this.getErrorMessage(error)));
      },
      {
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 5_000,
      },
    );

    return (): void => navigator.geolocation.clearWatch(watchId);
  }

  private getErrorMessage(error: GeolocationPositionError): string {
    if (error.code === error.PERMISSION_DENIED) {
      return "Necesitamos permiso para utilizar tu ubicación.";
    }

    if (error.code === error.TIMEOUT) {
      return "No hemos podido obtener tu ubicación a tiempo.";
    }

    return "No hemos podido determinar tu ubicación.";
  }
}
