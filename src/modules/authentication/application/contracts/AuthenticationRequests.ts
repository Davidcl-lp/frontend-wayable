export interface RegisterAccountRequest {
  readonly email: string;
  readonly displayName: string;
  readonly password: string;
}

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}
