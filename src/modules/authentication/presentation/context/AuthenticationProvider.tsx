"use client";

import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  LoginRequest,
  RegisterAccountRequest,
} from "../../application/contracts/AuthenticationRequests";
import {
  AuthenticationDependencies,
  createAuthenticationDependencies,
} from "../../composition/createAuthenticationDependencies";
import { UserAccessibilityProfile } from "../../domain/models/AuthenticatedUser";
import { AuthenticationSession } from "../../domain/models/AuthenticationSession";
import { AuthenticationRequestError } from "../../infrastructure/http/AuthenticationRequestError";
import {
  AuthenticationAction,
  AuthenticationContext,
  AuthenticationContextValue,
  AuthenticationStatus,
} from "./AuthenticationContext";

const dependencies: AuthenticationDependencies =
  createAuthenticationDependencies();

export interface AuthenticationProviderProps {
  readonly children: ReactNode;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof AuthenticationRequestError) {
    if (error.statusCode === 401) {
      return "Email o contraseña incorrectos";
    }
    if (error.statusCode === 409) {
      return "Ya hay una cuenta con ese email";
    }
    if (error.statusCode === 429) {
      return "Demasiados intentos, espera un poco";
    }
    if (error.statusCode === 400) {
      return "Revisa los datos";
    }

    return error.message;
  }

  return "No se pudo conectar con el servidor";
}

export function AuthenticationProvider({
  children,
}: AuthenticationProviderProps): React.JSX.Element {
  const [status, setStatus] = useState<AuthenticationStatus>("restoring");
  const [session, setSession] = useState<AuthenticationSession | null>(null);
  const [pendingAction, setPendingAction] =
    useState<AuthenticationAction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const acceptSession = useCallback((nextSession: AuthenticationSession): void => {
    setSession(nextSession);
    setStatus("authenticated");
    setErrorMessage(null);
  }, []);

  const clearSession = useCallback((): void => {
    setSession(null);
    setStatus("unauthenticated");
  }, []);

  useEffect((): (() => void) => {
    let isMounted = true;

    void dependencies.restoreSessionService
      .execute()
      .then((restoredSession: AuthenticationSession): void => {
        if (isMounted) {
          acceptSession(restoredSession);
        }
      })
      .catch((): void => {
        if (isMounted) {
          clearSession();
        }
      });

    return (): void => {
      isMounted = false;
    };
  }, [acceptSession, clearSession]);

  const register = useCallback(
    async (request: RegisterAccountRequest): Promise<void> => {
      setPendingAction("register");
      setErrorMessage(null);
      try {
        acceptSession(await dependencies.registerAccountService.execute(request));
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error));
        throw error;
      } finally {
        setPendingAction(null);
      }
    },
    [acceptSession],
  );

  const login = useCallback(
    async (request: LoginRequest): Promise<void> => {
      setPendingAction("login");
      setErrorMessage(null);
      try {
        acceptSession(await dependencies.loginService.execute(request));
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error));
        throw error;
      } finally {
        setPendingAction(null);
      }
    },
    [acceptSession],
  );

  const logout = useCallback(async (): Promise<void> => {
    setPendingAction("logout");
    setErrorMessage(null);
    try {
      await dependencies.logoutService.execute();
      clearSession();
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
      throw error;
    } finally {
      setPendingAction(null);
    }
  }, [clearSession]);

  const logoutAll = useCallback(async (): Promise<void> => {
    if (session === null) {
      clearSession();
      return;
    }

    setPendingAction("logout-all");
    setErrorMessage(null);
    try {
      await dependencies.logoutAllSessionsService.execute(session.accessToken);
      clearSession();
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
      throw error;
    } finally {
      setPendingAction(null);
    }
  }, [clearSession, session]);

  const updateAccessibilityProfile = useCallback(
    async (accessibilityProfile: UserAccessibilityProfile | null): Promise<void> => {
      if (session === null) {
        throw new Error("Inicia sesión para guardar tus necesidades en tu cuenta.");
      }

      setPendingAction("update-needs");
      setErrorMessage(null);
      try {
        const user = await dependencies.updateAccessibilityProfileService.execute(
          session.accessToken,
          accessibilityProfile,
        );
        setSession((current: AuthenticationSession | null): AuthenticationSession | null =>
          current === null
            ? null
            : new AuthenticationSession({
              user,
              accessToken: current.accessToken,
              accessTokenExpiresAt: current.accessTokenExpiresAt,
            }),
        );
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error));
        throw error;
      } finally {
        setPendingAction(null);
      }
    },
    [session],
  );

  const clearError = useCallback((): void => setErrorMessage(null), []);

  const contextValue = useMemo<AuthenticationContextValue>(
    (): AuthenticationContextValue => ({
      status,
      user: session?.user ?? null,
      accessToken: session?.accessToken ?? null,
      pendingAction,
      errorMessage,
      register,
      login,
      logout,
      logoutAll,
      updateAccessibilityProfile,
      clearError,
    }),
    [
      clearError,
      errorMessage,
      login,
      logout,
      logoutAll,
      pendingAction,
      register,
      session,
      status,
      updateAccessibilityProfile,
    ],
  );

  return (
    <AuthenticationContext.Provider value={contextValue}>
      {children}
    </AuthenticationContext.Provider>
  );
}
