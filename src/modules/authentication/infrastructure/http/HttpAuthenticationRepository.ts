import {
  AccessibilityNeedsChoice,
  DeleteAccountRequest,
  LoginRequest,
  NewPasswordRequest,
  PasswordResetRequest,
  RegisterAccountRequest,
} from "../../application/contracts/AuthenticationRequests";
import { AuthenticationRepository } from "../../application/repositories/AuthenticationRepository";
import { AuthenticatedUser } from "../../domain/models/AuthenticatedUser";
import { AuthenticationSession } from "../../domain/models/AuthenticationSession";
import { AuthenticationRequestError } from "./AuthenticationRequestError";
import { AuthenticationResponseParser } from "./AuthenticationResponseParser";

interface ErrorResponse {
  readonly error?: unknown;
}

export class HttpAuthenticationRepository implements AuthenticationRepository {
  private activeRefreshRequest: Promise<AuthenticationSession> | null = null;

  public constructor(
    private readonly apiBaseUrl: string,
    private readonly parser: AuthenticationResponseParser,
  ) {}

  public register(request: RegisterAccountRequest): Promise<AuthenticationSession> {
    return this.requestSession("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  public login(request: LoginRequest): Promise<AuthenticationSession> {
    return this.requestSession("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  public async refresh(): Promise<AuthenticationSession> {
    if (this.activeRefreshRequest === null) {
      this.activeRefreshRequest = this.requestSession("/api/auth/refresh", {
        method: "POST",
      });
    }

    const request = this.activeRefreshRequest;
    try {
      return await request;
    } finally {
      if (this.activeRefreshRequest === request) {
        this.activeRefreshRequest = null;
      }
    }
  }

  public async logout(): Promise<void> {
    await this.requestEmpty("/api/auth/logout", { method: "POST" });
  }

  public async logoutAll(accessToken: string): Promise<void> {
    await this.requestEmpty("/api/auth/logout-all", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  }

  public async requestPasswordReset(request: PasswordResetRequest): Promise<void> {
    await this.requestEmpty("/api/auth/password-reset", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  public async setNewPassword(request: NewPasswordRequest): Promise<void> {
    await this.requestEmpty("/api/auth/password-reset/confirm", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  public async deleteAccount(
    accessToken: string,
    request: DeleteAccountRequest,
  ): Promise<void> {
    await this.requestEmpty("/api/auth/me", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify(request),
    });
  }

  public async updateAccessibilityProfiles(
    accessToken: string,
    choice: AccessibilityNeedsChoice,
  ): Promise<AuthenticatedUser> {
    const response = await this.send("/api/auth/me/accessibility-profiles", {
      method: "PUT",
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify(choice),
    });
    const responseBody: unknown = await response.json().catch((): null => null);
    if (!response.ok) {
      throw this.createRequestError(response, responseBody);
    }

    return this.parser.parseUser(responseBody);
  }

  private async requestSession(
    path: string,
    request: RequestInit,
  ): Promise<AuthenticationSession> {
    const response = await this.send(path, request);
    const responseBody: unknown = await response.json().catch((): null => null);
    if (!response.ok) {
      throw this.createRequestError(response, responseBody);
    }

    return this.parser.parse(responseBody);
  }

  private async requestEmpty(path: string, request: RequestInit): Promise<void> {
    const response = await this.send(path, request);
    if (!response.ok) {
      const responseBody: unknown = await response.json().catch((): null => null);
      throw this.createRequestError(response, responseBody);
    }
  }

  private send(path: string, request: RequestInit): Promise<Response> {
    return fetch(new URL(path, this.apiBaseUrl), {
      ...request,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...request.headers,
      },
    });
  }

  private createRequestError(
    response: Response,
    responseBody: unknown,
  ): AuthenticationRequestError {
    const errorResponse = responseBody as ErrorResponse | null;
    const message =
      errorResponse && typeof errorResponse.error === "string"
        ? errorResponse.error
        : "No se pudo completar la autenticación.";
    return new AuthenticationRequestError(message, response.status);
  }
}
