"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { FiLock, FiMail, FiUser } from "react-icons/fi";
import { Button } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import { TextField } from "@/shared/components/TextField";
import { getSafeReturnPath } from "@/shared/utils/getSafeReturnPath";
import { AuthenticationPageFrame } from "../components/AuthenticationPageFrame";
import { PasswordField } from "../components/PasswordField";
import {
  accessibilityProfileOptions,
  AccessibilityProfileOption,
} from "@/modules/navigation/domain/models/AccessibilityProfile";
import {
  UserAccessibilityProfile,
  userAccessibilityProfiles,
} from "../../domain/models/AuthenticatedUser";
import { useAuthentication } from "../hooks/useAuthentication";

const minimumPasswordLength = 12;

export function SignUpScreen(): React.JSX.Element {
  const router = useRouter();
  const searchParameters = useSearchParams();
  const authentication = useAuthentication();
  const { clearError } = authentication;
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const returnPath = getSafeReturnPath(searchParameters.get("volver"), "/");
  const loginHref = returnPath === "/" ? "/login" : `/login?volver=${encodeURIComponent(returnPath)}`;

  useEffect((): void => clearError(), [clearError]);

  useEffect((): void => {
    if (authentication.status === "authenticated") {
      router.replace(returnPath);
    }
  }, [authentication.status, returnPath, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    setValidationMessage(null);

    if (password.length < minimumPasswordLength) {
      setValidationMessage("La contraseña tiene que tener al menos 12 caracteres");
      return;
    }

    try {
      await authentication.register({
        displayName: String(formData.get("displayName") ?? ""),
        email: String(formData.get("email") ?? ""),
        password,
        accessibilityProfile: readAccessibilityProfile(formData.get("accessibilityProfile")),
      });
      router.replace(returnPath);
    } catch {
      return;
    }
  }

  const errorMessage = validationMessage ?? authentication.errorMessage;

  return (
    <AuthenticationPageFrame
      screenTitle="Crear cuenta"
      backHref="/"
      eyebrow="Bienvenida a Wayable"
      title={<>Tu próximo camino<br />empieza aquí.</>}
      description="Guarda tus preferencias de accesibilidad."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <TextField id="display-name" name="displayName" label="Nombre público" placeholder="Tu nombre o un alias" leadingIcon={<FiUser />} autoComplete="nickname" minLength={2} maxLength={80} required />
        <TextField id="email" name="email" type="email" label="Correo electrónico" placeholder="tu@correo.com" leadingIcon={<FiMail />} autoComplete="email" required />
        <PasswordField id="password" name="password" label="Contraseña" placeholder="Crea una contraseña" leadingIcon={<FiLock />} hint="Usa al menos 8 caracteres." autoComplete="new-password" maxLength={128} required />
        <PasswordField id="password" name="password" label="Contraseña" placeholder="Crea una contraseña" leadingIcon={<FiLock />} hint="Usa al menos 12 caracteres." autoComplete="new-password" minLength={12} maxLength={128} required />
        <label htmlFor="signup-profile" style={{ display: "block", marginBottom: 4 }}>¿Cómo te mueves? (opcional)</label>
        <select id="signup-profile" name="accessibilityProfile" defaultValue="" style={{ width: "100%", padding: 10, border: "1px solid #bdccc5", borderRadius: 10, marginBottom: 16, background: "white" }}>
          <option value="">Prefiero no decirlo</option>
          {accessibilityProfileOptions.map((option: AccessibilityProfileOption) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        {errorMessage && <Notice tone="danger" role="alert">{errorMessage}</Notice>}
        <Button size="large" fullWidth type="submit" isLoading={authentication.pendingAction === "register"}>Crear mi cuenta</Button>
      </form>
      <p className="screen-note screen-note--center">
        ¿Ya tienes cuenta? <Link href={loginHref} className="text-link">Inicia sesión</Link>
      </p>
    </AuthenticationPageFrame>
  );
}

function readAccessibilityProfile(value: FormDataEntryValue | null): UserAccessibilityProfile | null {
  return userAccessibilityProfiles.find((profile: UserAccessibilityProfile): boolean => profile === value) ?? null;
}
