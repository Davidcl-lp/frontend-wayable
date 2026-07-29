"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { AccessibilityProfileType } from "@/modules/navigation/domain/models/AccessibilityProfile";
import { AccessibilityNeedsPicker } from "@/modules/navigation/presentation/components/AccessibilityNeedsPicker";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Button, ButtonLink } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { getSafeReturnPath } from "@/shared/utils/getSafeReturnPath";

export function AccessibilityNeedsScreen(): React.JSX.Element {
  const searchParameters = useSearchParams();
  const authentication = useAuthentication();
  const { clearError } = authentication;
  const returnPath = getSafeReturnPath(searchParameters.get("volver"), "/");

  useEffect((): void => clearError(), [clearError]);

  if (authentication.user === null) {
    return (
      <AppScreen
        header={<AppHeader title="Tus necesidades" backHref={returnPath} />}
        contentClassName="screen-stack"
      >
        <PageIntro
          eyebrow="Personaliza tu experiencia"
          title="Un camino para ti."
          description="Entra en tu cuenta para guardar cómo te mueves y que las rutas se adapten a ti."
        />
        {authentication.status === "restoring" ? (
          <div className="account-loading" role="status">
            <span className="ui-spinner" aria-hidden="true" />
            Cargando...
          </div>
        ) : (
          <ButtonLink href="/login?volver=/necesidades" size="large" fullWidth>Entrar</ButtonLink>
        )}
      </AppScreen>
    );
  }

  return (
    <AccessibilityNeedsForm
      key={authentication.user.id}
      initialProfile={authentication.user.accessibilityProfile}
      returnPath={returnPath}
    />
  );
}

interface AccessibilityNeedsFormProps {
  readonly initialProfile: AccessibilityProfileType | null;
  readonly returnPath: string;
}

function AccessibilityNeedsForm({ initialProfile, returnPath }: AccessibilityNeedsFormProps): React.JSX.Element {
  const router = useRouter();
  const authentication = useAuthentication();
  const [selectedProfile, setSelectedProfile] = useState<AccessibilityProfileType | null>(initialProfile);

  async function save(): Promise<void> {
    try {
      await authentication.updateAccessibilityProfile(selectedProfile);
      router.push(returnPath);
    } catch {
      return;
    }
  }

  return (
    <AppScreen
      header={<AppHeader title="Tus necesidades" backHref={returnPath} />}
      contentClassName="screen-stack"
      footer={
        <Button
          size="large"
          fullWidth
          isLoading={authentication.pendingAction === "update-needs"}
          onClick={(): void => {
            void save();
          }}
        >
          Guardar cambios
        </Button>
      }
    >
      <PageIntro
        eyebrow="Personaliza tu experiencia"
        title="Un camino para ti."
        description="Elige cómo te mueves para que las rutas se adapten a ti. Puedes desmarcarla para borrarla."
      />
      <AccessibilityNeedsPicker
        name="accessibility-needs"
        legend="Elige tu necesidad"
        hint="Puedes cambiarla después."
        selectedProfile={selectedProfile}
        onChange={setSelectedProfile}
      />
      {authentication.errorMessage && <Notice tone="danger" role="alert">{authentication.errorMessage}</Notice>}
      <p className="screen-note">No necesitas indicar un diagnóstico.</p>
    </AppScreen>
  );
}
