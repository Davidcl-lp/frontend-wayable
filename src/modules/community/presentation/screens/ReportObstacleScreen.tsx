"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FiLogIn } from "react-icons/fi";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { useNavigationSession } from "@/modules/navigation/presentation/hooks/useNavigationSession";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { ButtonLink } from "@/shared/components/Button";
import { PageIntro } from "@/shared/components/PageIntro";
import { ObstacleReportWizard } from "../components/ObstacleReportWizard";
import { useCommunity } from "../hooks/useCommunity";

export function ReportObstacleScreen(): React.JSX.Element {
  const router = useRouter();
  const authentication = useAuthentication();
  const community = useCommunity();
  const { dependencies } = useNavigationSession();
  const { clearError } = community;

  useEffect((): void => clearError(), [clearError]);

  if (authentication.status === "restoring") {
    return (
      <AppScreen header={<AppHeader title="Reportar obstáculo" backHref="/comunidad" leadingKind="close" />}>
        <div className="account-loading" role="status">
          <span className="ui-spinner" aria-hidden="true" />
          Recuperando tu sesión…
        </div>
      </AppScreen>
    );
  }

  if (authentication.status === "unauthenticated") {
    return (
      <AppScreen
        showTabs
        header={<AppHeader title="Reportar obstáculo" backHref="/comunidad" leadingKind="close" />}
        contentClassName="screen-stack screen-stack--spacious"
      >
        <PageIntro
          title="Inicia sesión para reportar."
          description="Las aportaciones van asociadas a una cuenta para que la comunidad pueda valorarlas."
        />
        <ButtonLink href="/login?volver=/comunidad/reportar" size="large" fullWidth leadingIcon={<FiLogIn />}>
          Iniciar sesión
        </ButtonLink>
        <ButtonLink href="/signup?volver=/comunidad/reportar" size="large" fullWidth variant="secondary">
          Crear una cuenta
        </ButtonLink>
      </AppScreen>
    );
  }

  return (
    <ObstacleReportWizard
      isSubmitting={community.isLoading}
      errorMessage={community.errorMessage}
      searchPlacesService={dependencies.searchPlacesService}
      findLocationCandidates={community.findLocationCandidates}
      createObstacle={community.createObstacle}
      onClose={(): void => router.push("/comunidad")}
      onPublished={(): void => router.replace("/comunidad/publicado")}
    />
  );
}
