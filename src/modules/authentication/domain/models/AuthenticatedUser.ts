export interface AuthenticatedUserData {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
}

export class AuthenticatedUser {
  public readonly id: string;
  public readonly email: string;
  public readonly displayName: string;

  public constructor(data: AuthenticatedUserData) {
    this.id = data.id;
    this.email = data.email;
    this.displayName = data.displayName;
  }
}
