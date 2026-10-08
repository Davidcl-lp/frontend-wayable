"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect } from "react";
import { FiLock, FiMail } from "react-icons/fi";
import { Button, ButtonLink } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import { TextField } from "@/shared/components/TextField";
import { getSafeReturnPath } from "@/shared/utils/getSafeReturnPath";
import { AuthenticationPageFrame } from "../components/AuthenticationPageFrame";
import { PasswordField } from "../components/PasswordField";
import { useAuthentication } from "../hooks/useAuthentication";

export function LoginScreen(): React.JSX.Element {
  const router = useRouter();
  const searchParameters = useSearchParams();
  const authentication = useAuthentication();
  const { clearError } = authentication;
  const returnPath = getSafeReturnPath(searchParameters.get("volver"), "/explorar");
  const signupHref = returnPath === "/explorar" ? "/signup" : `/signup?volver=${encodeURIComponent(returnPath)}`;

  useEffect((): void => clearError(), [clearError]);

  useEffect((): void => {
    if (authentication.status === "authenticated") {
      router.replace(returnPath);
    }
  }, [authentication.status, returnPath, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    try {
      await authentication.login({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      });
      router.replace(returnPath);
    } catch {
    }
  }

  return (
    <AuthenticationPageFrame
      screenTitle="Iniciar sesión"
      backHref="/explorar"
      showBrand
      eyebrow="Continúa tu camino"
      title={<>Qué bien verte<br />por aquí.</>}
      description="Accede a tus preferencias de accesibilidad."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <TextField id="login-email" name="email" type="email" label="Correo electrónico" placeholder="tu@correo.com" leadingIcon={<FiMail />} autoComplete="email" required />
        <PasswordField id="login-password" name="password" label="Contraseña" placeholder="Introduce tu contraseña" leadingIcon={<FiLock />} autoComplete="current-password" required />
        <p className="screen-note">
          <Link href="/recuperar" className="text-link">¿Has olvidado tu contraseña?</Link>
        </p>
        {authentication.errorMessage && <Notice tone="danger" role="alert">{authentication.errorMessage}</Notice>}
        <Button size="large" fullWidth type="submit" isLoading={authentication.pendingAction === "login"}>Entrar</Button>
      </form>
      <ButtonLink href={signupHref} variant="secondary" size="large" fullWidth>Crear una cuenta</ButtonLink>
      <p className="screen-note screen-note--center">
        También puedes <Link href="/explorar" className="text-link">explorar el mapa sin cuenta</Link>.
      </p>
    </AuthenticationPageFrame>
  );
}
