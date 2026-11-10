"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { AccessibilityProfileType } from "@/modules/navigation/domain/models/AccessibilityProfile";
import { AccessibilityNeedsPicker } from "@/modules/navigation/presentation/components/AccessibilityNeedsPicker";
import { useNavigationSession } from "@/modules/navigation/presentation/hooks/useNavigationSession";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Button } from "@/shared/components/Button";
import { CheckboxField } from "@/shared/components/CheckboxField";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { getSafeReturnPath } from "@/shared/utils/getSafeReturnPath";

export function AccessibilityNeedsScreen(): React.JSX.Element {
  const router = useRouter();
  const searchParameters = useSearchParams();
  const authentication = useAuthentication();
  const { preferredProfiles, accountStoresProfiles, saveAccessibilityProfiles } = useNavigationSession();
  const [storeInAccountChoice, setStoreInAccountChoice] = useState<boolean | null>(null);
  const storeInAccount = storeInAccountChoice ?? accountStoresProfiles;
  const [draftProfiles, setDraftProfiles] =
    useState<readonly AccessibilityProfileType[] | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const returnPath = getSafeReturnPath(searchParameters.get("volver"), "/explorar");
  const chosenProfiles = draftProfiles ?? preferredProfiles;
  const isOnboarding = returnPath.startsWith("/signup");
  const isSaving = authentication.pendingAction === "update-needs";

  async function save(): Promise<void> {
    setSaveError(null);
    try {
      await saveAccessibilityProfiles(chosenProfiles, {
        storeInAccount: storeInAccount && chosenProfiles.length > 0,
      });
      router.push(returnPath);
    } catch (error: unknown) {
      setSaveError(error instanceof Error ? error.message : "No se pudieron guardar tus necesidades.");
    }
  }

  return (
    <AppScreen
      header={<AppHeader title="Tus necesidades" backHref={isOnboarding ? "/bienvenida" : returnPath} />}
      contentClassName="screen-stack"
      footer={
        <Button
          size="large"
          fullWidth
          disabled={authentication.status === "restoring"}
          isLoading={isSaving}
          onClick={(): void => {
            void save();
          }}
        >
          {isOnboarding ? "Guardar y continuar" : "Guardar cambios"}
        </Button>
      }
    >
      <PageIntro
        eyebrow="Personaliza tu experiencia"
        title="Un camino para ti."
        description="Marca lo que se aplique a ti. Combinaremos tus necesidades usando los datos disponibles. Puedes desmarcarlas todas para borrarlas."
      />
      {authentication.status === "authenticated" && (
        <CheckboxField
          name="healthDataConsent"
          checked={storeInAccount}
          onChange={(event): void => setStoreInAccountChoice(event.target.checked)}
          label="Consiento expresamente guardar mis necesidades de accesibilidad, que pueden revelar datos de salud, en mi cuenta para usarlas en otros dispositivos."
        />
      )}
      <Notice tone="neutral">
        {accountStoresProfiles
          ? "Ya guardas necesidades en tu cuenta. Desmarca el consentimiento y guarda para retirarlo y borrarlas de la cuenta. Las seleccionadas seguirán en este dispositivo; desmárcalas todas para borrarlas también aquí."
          : "Se recuerdan en este dispositivo. Guardarlas en la cuenta es opcional. Al calcular una ruta, se envían al servidor junto con el origen y el destino, sin crear un historial de cuenta."}
      </Notice>
      <p className="screen-note">
        <Link href="/privacidad" target="_blank" rel="noopener noreferrer" className="text-link">Cómo tratamos tus datos (nueva pestaña)</Link>.
      </p>
      <AccessibilityNeedsPicker
        name="accessibility-needs"
        legend="Elige tus necesidades"
        hint="Puedes cambiarlas después."
        selectedProfiles={chosenProfiles}
        onChange={setDraftProfiles}
      />
      {saveError && <Notice tone="danger" role="alert">{saveError}</Notice>}
      <p className="screen-note">No necesitas indicar un diagnóstico.</p>
    </AppScreen>
  );
}
