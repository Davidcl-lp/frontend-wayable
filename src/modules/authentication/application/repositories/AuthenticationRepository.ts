import {
  LoginRequest,
  RegisterAccountRequest,
} from "../contracts/AuthenticationRequests";
import { AuthenticationSession } from "../../domain/models/AuthenticationSession";

export interface AuthenticationRepository {
  register(request: RegisterAccountRequest): Promise<AuthenticationSession>;
  login(request: LoginRequest): Promise<AuthenticationSession>;
  refresh(): Promise<AuthenticationSession>;
  logout(): Promise<void>;
  logoutAll(accessToken: string): Promise<void>;
}
