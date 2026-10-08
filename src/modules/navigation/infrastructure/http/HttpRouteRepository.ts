import {
  FindRouteRequest,
  RouteRepository,
} from "../../application/repositories/RouteRepository";
import { RoutePath } from "../../domain/models/RoutePath";
import { RouteResponseParser } from "./RouteResponseParser";

interface ErrorResponseBody {
  readonly error?: string;
}

export class HttpRouteRepository implements RouteRepository {
  public constructor(
    private readonly apiBaseUrl: string,
    private readonly responseParser: RouteResponseParser,
  ) {}

  public async findRoute(request: FindRouteRequest): Promise<RoutePath> {
    const requestUrl = new URL("/api/routes", this.apiBaseUrl);
    requestUrl.search = new URLSearchParams({
      originLatitude: String(request.origin.latitude),
      originLongitude: String(request.origin.longitude),
      destinationLatitude: String(request.destination.latitude),
      destinationLongitude: String(request.destination.longitude),
      accessibilityProfiles: request.accessibilityProfiles.join(","),
    }).toString();
    const response = await fetch(requestUrl, {
      ...(request.signal === undefined ? {} : { signal: request.signal }),
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      const message = await this.readErrorMessage(response);
      throw new Error(message);
    }

    const responseBody: unknown = await response.json();
    return this.responseParser.parse(responseBody);
  }

  private async readErrorMessage(response: Response): Promise<string> {
    try {
      const responseBody: unknown = await response.json();

      if (
        typeof responseBody === "object" &&
        responseBody !== null &&
        "error" in responseBody
      ) {
        const errorBody = responseBody as ErrorResponseBody;
        return errorBody.error ?? "No se pudo calcular la ruta.";
      }
    } catch {
      return "No se pudo calcular la ruta.";
    }

    return "No se pudo calcular la ruta.";
  }
}
