"use client";

import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import { FiLock } from "react-icons/fi";
import { Button, ButtonLink } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import { AuthenticationPageFrame } from "../components/AuthenticationPageFrame";
import { PasswordField } from "../components/PasswordField";
import { useAuthentication } from "../hooks/useAuthentication";

type LinkState = "reading" | "missing" | "ready" | "done";

let capturedToken: string | null | undefined;

function readTokenFromFragment(): string | null {
  if (capturedToken === undefined) {
    capturedToken = new URLSearchParams(window.location.hash.slice(1)).get("token");
    if (capturedToken !== null) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }
  return capturedToken;
}

function subscribeToNothing(): () => void {
  return (): void => undefined;
}

function readNoTokenOnServer(): undefined {
  return undefined;
}

export function ResetPasswordScreen(): React.JSX.Element {
  const authentication = useAuthentication();
  const { clearError } = authentication;
  const token = useSyncExternalStore<string | null | undefined>(
    subscribeToNothing,
    readTokenFromFragment,
    readNoTokenOnServer,
  );
  const [isDone, setIsDone] = useState(false);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const linkState: LinkState = isDone
    ? "done"
    : token === undefined
      ? "reading"
      : token === null
        ? "missing"
        : "ready";

  useEffect((): void => clearError(), [clearError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (typeof token !== "string") return;
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    if (password !== String(formData.get("passwordRepeat") ?? "")) {
      setValidationMessage("Las dos contraseñas no coinciden.");
      return;
    }

    setValidationMessage(null);
    try {
      await authentication.setNewPassword({ token, password });
      setIsDone(true);
    } catch {
    }
  }

  if (linkState === "done") {
    return (
      <AuthenticationPageFrame
        screenTitle="Nueva contraseña"
        backHref="/login"
        eyebrow="Listo"
        title={<>Contraseña<br />cambiada.</>}
        description="Ya puedes entrar con tu contraseña nueva. Por seguridad, hemos cerrado la sesión en todos tus dispositivos."
      >
        <ButtonLink href="/login" size="large" fullWidth>Iniciar sesión</ButtonLink>
      </AuthenticationPageFrame>
    );
  }

  if (linkState === "missing") {
    return (
      <AuthenticationPageFrame
        screenTitle="Nueva contraseña"
        backHref="/login"
        eyebrow="Enlace incompleto"
        title={<>Este enlace<br />no funciona.</>}
        description="Abre el enlace directamente desde el correo de recuperación, o pide uno nuevo."
      >
        <ButtonLink href="/recuperar" size="large" fullWidth>Pedir un enlace nuevo</ButtonLink>
      </AuthenticationPageFrame>
    );
  }

  const errorMessage = validationMessage ?? authentication.errorMessage;

  return (
    <AuthenticationPageFrame
      screenTitle="Nueva contraseña"
      backHref="/login"
      eyebrow="Recupera tu cuenta"
      title={<>Elige una<br />contraseña nueva.</>}
      description="Al guardarla se cerrará la sesión en todos tus dispositivos."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <PasswordField
          id="new-password"
          name="password"
          label="Contraseña nueva"
          placeholder="Crea una contraseña"
          leadingIcon={<FiLock />}
          hint="Usa al menos 12 caracteres."
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          required
          disabled={linkState === "reading"}
        />
        <PasswordField
          id="new-password-repeat"
          name="passwordRepeat"
          label="Repite la contraseña"
          placeholder="Escríbela otra vez"
          leadingIcon={<FiLock />}
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          required
          disabled={linkState === "reading"}
        />
        {errorMessage && <Notice tone="danger" role="alert">{errorMessage}</Notice>}
        <Button
          size="large"
          fullWidth
          type="submit"
          disabled={linkState === "reading"}
          isLoading={authentication.pendingAction === "set-new-password"}
        >
          Guardar la contraseña
        </Button>
      </form>
      {authentication.errorMessage && (
        <ButtonLink href="/recuperar" variant="secondary" size="large" fullWidth>
          Pedir un enlace nuevo
        </ButtonLink>
      )}
    </AuthenticationPageFrame>
  );
}
