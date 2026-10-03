"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { FiLock, FiMail, FiUser } from "react-icons/fi";
import { AccessibilityProfileType } from "@/modules/navigation/domain/models/AccessibilityProfile";
import { AccessibilityNeedsPicker } from "@/modules/navigation/presentation/components/AccessibilityNeedsPicker";
import { useNavigationSession } from "@/modules/navigation/presentation/hooks/useNavigationSession";
import { usePreferences } from "@/modules/preferences/presentation/hooks/usePreferences";
import { Button } from "@/shared/components/Button";
import { CheckboxField } from "@/shared/components/CheckboxField";
import { Notice } from "@/shared/components/Notice";
import { TextField } from "@/shared/components/TextField";
import { getSafeReturnPath } from "@/shared/utils/getSafeReturnPath";
import { AuthenticationPageFrame } from "../components/AuthenticationPageFrame";
import { PasswordField } from "../components/PasswordField";
import { useAuthentication } from "../hooks/useAuthentication";

export function SignUpScreen(): React.JSX.Element {
  const router = useRouter();
  const searchParameters = useSearchParams();
  const authentication = useAuthentication();
  const { preferredProfiles } = useNavigationSession();
  const { setAccessibilityProfiles } = usePreferences();
  const [storeInAccount, setStoreInAccount] = useState(false);
  const { clearError } = authentication;
  const [draftProfiles, setDraftProfiles] =
    useState<readonly AccessibilityProfileType[] | null>(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const returnPath = getSafeReturnPath(searchParameters.get("volver"), "/explorar");
  const chosenProfiles = draftProfiles ?? preferredProfiles;
  const loginHref = returnPath === "/explorar" ? "/login" : `/login?volver=${encodeURIComponent(returnPath)}`;

  useEffect((): void => clearError(), [clearError]);

  useEffect((): void => {
    if (authentication.status === "authenticated") {
      router.replace(returnPath);
    }
  }, [authentication.status, returnPath, router]);

  function changeProfiles(profiles: AccessibilityProfileType[]): void {
    setDraftProfiles(profiles);
    if (profiles.length > 0) setValidationMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (storeInAccount && chosenProfiles.length === 0) {
      setValidationMessage("Elige las necesidades que quieres guardar o desmarca el consentimiento.");
      return;
    }

    setValidationMessage(null);
    const formData = new FormData(event.currentTarget);
    try {
      await authentication.register({
        displayName: String(formData.get("displayName") ?? ""),
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        accessibilityProfiles: storeInAccount ? chosenProfiles : [],
        healthDataConsent: storeInAccount,
        confirmsMinimumAge: formData.get("confirmsMinimumAge") === "on",
      });
      setAccessibilityProfiles(chosenProfiles);
      router.replace(returnPath);
    } catch {
    }
  }

  const errorMessage = validationMessage ?? authentication.errorMessage;

  return (
    <AuthenticationPageFrame
      screenTitle="Crear cuenta"
      backHref="/explorar"
      eyebrow="Bienvenida a Wayable"
      title={<>Tu próximo camino<br />empieza aquí.</>}
      description="Guarda tus preferencias y participa en la comunidad."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <TextField id="display-name" name="displayName" label="Nombre público" placeholder="Tu nombre o un alias" hint="Aparecerá junto a tus aportaciones." leadingIcon={<FiUser />} autoComplete="nickname" minLength={2} maxLength={80} required />
        <TextField id="email" name="email" type="email" label="Correo electrónico" placeholder="tu@correo.com" leadingIcon={<FiMail />} autoComplete="email" required />
        <PasswordField id="password" name="password" label="Contraseña" placeholder="Crea una contraseña" leadingIcon={<FiLock />} hint="Usa al menos 12 caracteres." autoComplete="new-password" minLength={12} maxLength={128} required />
        <AccessibilityNeedsPicker
          name="signup-accessibility-needs"
          legend="Tus necesidades (opcional)"
          hint="Puedes crear una cuenta sin elegir ninguna. Si eliges varias, combinaremos sus condiciones con los datos disponibles."
          selectedProfiles={chosenProfiles}
          onChange={changeProfiles}
        />
        <p className="screen-note">
          Tus preferencias se recuerdan en este dispositivo. Al calcular una ruta se envían al
          servidor junto con los puntos elegidos; no se guardan como historial de tu cuenta.
        </p>
        <CheckboxField
          name="healthDataConsent"
          checked={storeInAccount}
          onChange={(event): void => setStoreInAccount(event.target.checked)}
          label="Consiento expresamente que Wayable guarde mis necesidades de accesibilidad, que pueden revelar datos de salud, en mi cuenta para usarlas en otros dispositivos. Es opcional y puedo retirarlo desde Mis necesidades."
        />
        <CheckboxField name="confirmsMinimumAge" required label="Confirmo que tengo 14 años o más." />
        <p className="screen-note">
          Consulta la <Link href="/privacidad" target="_blank" rel="noopener noreferrer" className="text-link">política de privacidad (nueva pestaña)</Link> y
          las <Link href="/aviso-legal" target="_blank" rel="noopener noreferrer" className="text-link">condiciones de uso (nueva pestaña)</Link> sin perder el formulario.
        </p>
        <CheckboxField
          name="acceptsTerms"
          required
          label="He leído la información de privacidad y acepto las condiciones de uso."
        />
        {errorMessage && <Notice tone="danger" role="alert">{errorMessage}</Notice>}
        <Button size="large" fullWidth type="submit" isLoading={authentication.pendingAction === "register"}>Crear mi cuenta</Button>
      </form>
      <p className="screen-note screen-note--center">
        ¿Ya tienes cuenta? <Link href={loginHref} className="text-link">Inicia sesión</Link>
      </p>
    </AuthenticationPageFrame>
  );
}
