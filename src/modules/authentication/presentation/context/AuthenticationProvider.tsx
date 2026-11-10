"use client";

import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AccessibilityNeedsChoice,
  DeleteAccountRequest,
  LoginRequest,
  NewPasswordRequest,
  PasswordResetRequest,
  RegisterAccountRequest,
} from "../../application/contracts/AuthenticationRequests";
import {
  AuthenticationDependencies,
  createAuthenticationDependencies,
} from "../../composition/createAuthenticationDependencies";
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
const refreshAdvanceMilliseconds = 60_000;
const minimumRefreshDelayMilliseconds = 1_000;

export interface AuthenticationProviderProps {
  readonly children: ReactNode;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof AuthenticationRequestError) {
    if (error.statusCode === 401) {
      return "El correo o la contraseña no son correctos.";
    }
    if (error.statusCode === 409) {
      return "Ya existe una cuenta con ese correo electrónico.";
    }
    if (error.statusCode === 422) {
      return "Para guardar tus necesidades en la cuenta tienes que dar tu consentimiento explícito.";
    }
    if (error.statusCode === 429) {
      return "Has realizado demasiados intentos. Espera un momento y vuelve a probar.";
    }
    if (error.statusCode === 400) {
      return "Revisa los datos introducidos e inténtalo de nuevo.";
    }

    return error.message;
  }

  return "No se pudo conectar con el servicio de autenticación.";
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

  useEffect((): (() => void) | undefined => {
    if (session === null) {
      return undefined;
    }

    const refreshDelay = Math.max(
      session.accessTokenExpiresAt.getTime() -
        Date.now() -
        refreshAdvanceMilliseconds,
      minimumRefreshDelayMilliseconds,
    );
    const timeoutId = window.setTimeout((): void => {
      void dependencies.restoreSessionService
        .execute()
        .then(acceptSession)
        .catch(clearSession);
    }, refreshDelay);

    return (): void => window.clearTimeout(timeoutId);
  }, [acceptSession, clearSession, session]);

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

  const updateAccessibilityProfiles = useCallback(
    async (choice: AccessibilityNeedsChoice): Promise<void> => {
      if (session === null) {
        throw new Error("Inicia sesión para guardar tus necesidades en tu cuenta.");
      }

      setPendingAction("update-needs");
      setErrorMessage(null);
      try {
        const user = await dependencies.updateAccessibilityProfilesService.execute(
          session.accessToken,
          choice,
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

  const deleteAccount = useCallback(
    async (request: DeleteAccountRequest): Promise<void> => {
      if (session === null) {
        throw new Error("Inicia sesión para eliminar tu cuenta.");
      }

      setPendingAction("delete-account");
      setErrorMessage(null);
      try {
        await dependencies.deleteAccountService.execute(session.accessToken, request);
        clearSession();
      } catch (error: unknown) {
        setErrorMessage(
          error instanceof AuthenticationRequestError && error.statusCode === 401
            ? "La contraseña no es correcta."
            : getErrorMessage(error),
        );
        throw error;
      } finally {
        setPendingAction(null);
      }
    },
    [clearSession, session],
  );

  const requestPasswordReset = useCallback(
    async (request: PasswordResetRequest): Promise<void> => {
      setPendingAction("request-password-reset");
      setErrorMessage(null);
      try {
        await dependencies.requestPasswordResetService.execute(request);
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error));
        throw error;
      } finally {
        setPendingAction(null);
      }
    },
    [],
  );

  const setNewPassword = useCallback(
    async (request: NewPasswordRequest): Promise<void> => {
      setPendingAction("set-new-password");
      setErrorMessage(null);
      try {
        await dependencies.setNewPasswordService.execute(request);
        clearSession();
      } catch (error: unknown) {
        setErrorMessage(
          error instanceof AuthenticationRequestError && error.statusCode === 400
            ? "El enlace no es válido, ya se ha usado o ha caducado. Pide uno nuevo."
            : getErrorMessage(error),
        );
        throw error;
      } finally {
        setPendingAction(null);
      }
    },
    [clearSession],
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
      updateAccessibilityProfiles,
      deleteAccount,
      requestPasswordReset,
      setNewPassword,
      clearError,
    }),
    [
      clearError,
      deleteAccount,
      errorMessage,
      login,
      logout,
      logoutAll,
      pendingAction,
      register,
      requestPasswordReset,
      session,
      setNewPassword,
      status,
      updateAccessibilityProfiles,
    ],
  );

  return (
    <AuthenticationContext.Provider value={contextValue}>
      {children}
    </AuthenticationContext.Provider>
  );
}
