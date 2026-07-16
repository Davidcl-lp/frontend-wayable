import { AuthenticatedUser } from "./AuthenticatedUser";

export interface AuthenticationSessionData {
  readonly user: AuthenticatedUser;
  readonly accessToken: string;
  readonly accessTokenExpiresAt: Date;
}

export class AuthenticationSession {
  public readonly user: AuthenticatedUser;
  public readonly accessToken: string;
  public readonly accessTokenExpiresAt: Date;

  public constructor(data: AuthenticationSessionData) {
    this.user = data.user;
    this.accessToken = data.accessToken;
    this.accessTokenExpiresAt = data.accessTokenExpiresAt;
  }
}
