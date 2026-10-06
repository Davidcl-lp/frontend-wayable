"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { FiMail } from "react-icons/fi";
import { Button, ButtonLink } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import { TextField } from "@/shared/components/TextField";
import { AuthenticationPageFrame } from "../components/AuthenticationPageFrame";
import { useAuthentication } from "../hooks/useAuthentication";

export function ForgotPasswordScreen(): React.JSX.Element {
  const authentication = useAuthentication();
  const { clearError } = authentication;
  const [sentTo, setSentTo] = useState<string | null>(null);

  useEffect((): void => clearError(), [clearError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    try {
      await authentication.requestPasswordReset({ email });
      setSentTo(email);
    } catch {
    }
  }

  if (sentTo !== null) {
    return (
      <AuthenticationPageFrame
        screenTitle="Recuperar la cuenta"
        backHref="/login"
        eyebrow="Revisa tu correo"
        title={<>Te hemos enviado<br />un enlace.</>}
        description={`Si ${sentTo} tiene una cuenta en Wayable, recibirás un correo con un enlace para elegir una contraseña nueva.`}
      >
        <Notice tone="neutral" role="status">
          El enlace caduca en 30 minutos y solo sirve una vez. Si no lo ves en unos minutos,
          mira en la carpeta de spam o vuelve a pedirlo.
        </Notice>
        <ButtonLink href="/login" size="large" fullWidth>Volver a iniciar sesión</ButtonLink>
        <Button variant="secondary" size="large" fullWidth onClick={(): void => setSentTo(null)}>
          Usar otro correo
        </Button>
      </AuthenticationPageFrame>
    );
  }

  return (
    <AuthenticationPageFrame
      screenTitle="Recuperar la cuenta"
      backHref="/login"
      eyebrow="¿Has olvidado tu contraseña?"
      title={<>Te ayudamos a<br />volver a entrar.</>}
      description="Escribe el correo de tu cuenta y te enviaremos un enlace para elegir una contraseña nueva."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <TextField
          id="recovery-email"
          name="email"
          type="email"
          label="Correo electrónico"
          placeholder="tu@correo.com"
          leadingIcon={<FiMail />}
          autoComplete="email"
          required
        />
        {authentication.errorMessage && <Notice tone="danger" role="alert">{authentication.errorMessage}</Notice>}
        <Button
          size="large"
          fullWidth
          type="submit"
          isLoading={authentication.pendingAction === "request-password-reset"}
        >
          Enviar el enlace
        </Button>
      </form>
      <p className="screen-note screen-note--center">
        ¿Te has acordado? <Link href="/login" className="text-link">Inicia sesión</Link>
      </p>
    </AuthenticationPageFrame>
  );
}
