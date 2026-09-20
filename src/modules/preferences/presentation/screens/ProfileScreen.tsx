"use client";

import { useRouter } from "next/navigation";
import { FiDownload, FiLogIn, FiLogOut, FiShield, FiSmartphone, FiUser } from "react-icons/fi";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { getAccessibilityProfileOption } from "@/modules/navigation/domain/models/AccessibilityProfile";
import { getAccessibilityNeedsIcon } from "@/modules/navigation/presentation/accessibilityProfileIcons";
import { AppScreen } from "@/shared/components/AppScreen";
import { Brand } from "@/shared/components/Brand";
import { Button, ButtonLink } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { IconTile } from "@/shared/components/IconTile";
import { LinkCard } from "@/shared/components/LinkCard";
import { ListItem } from "@/shared/components/ListItem";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { useInstallPrompt } from "@/shared/hooks/useInstallPrompt";

const memberSinceFormatter = new Intl.DateTimeFormat("es-ES", { dateStyle: "long" });

export function ProfileScreen(): React.JSX.Element {
  const authentication = useAuthentication();
  const router = useRouter();
  const installPrompt = useInstallPrompt();
  const user = authentication.user;
  const accessibilityProfile = user?.accessibilityProfile ?? null;

  return (
    <AppScreen
      showTabs
      header={
        <header className="app-brand-header">
          <Brand />
        </header>
      }
      contentClassName="screen-stack"
    >
      <PageIntro title="Tu Wayable." description="Configura cómo quieres moverte." />

      {user !== null && (
        <LinkCard
          href="/necesidades"
          tone="soft"
          icon={getAccessibilityNeedsIcon(accessibilityProfile === null ? [] : [accessibilityProfile])}
          title="Mis necesidades"
          description={
            accessibilityProfile === null
              ? "Sin elegir · elegir ahora"
              : `${getAccessibilityProfileOption(accessibilityProfile).label} · editar`
          }
        />
      )}

      <Card className="settings-card">
        <ListItem
          leading={<IconTile icon={<FiSmartphone />} />}
          title="Instalar Wayable"
          description={
            installPrompt.availability === "installed"
              ? "Ya está instalada en este dispositivo."
              : installPrompt.availability === "prompt"
                ? "Accede desde la pantalla de inicio."
                : "Usa «Añadir a pantalla de inicio» en el menú del navegador."
          }
        />
        {installPrompt.availability === "prompt" && (
          <Button
            variant="tonal"
            fullWidth
            leadingIcon={<FiDownload />}
            onClick={(): void => {
              void installPrompt.install();
            }}
          >
            Instalar
          </Button>
        )}
      </Card>

      <h2 className="section-title">Cuenta</h2>
      {authentication.status === "restoring" && (
        <div className="account-loading" role="status">
          <span className="ui-spinner" aria-hidden="true" />
          Recuperando tu sesión…
        </div>
      )}

      {authentication.status === "unauthenticated" && (
        <>
          <p className="screen-lead">
            Con una cuenta guardas tu perfil de accesibilidad.
          </p>
          <ButtonLink href="/login?volver=/perfil" size="large" fullWidth leadingIcon={<FiLogIn />}>
            Iniciar sesión
          </ButtonLink>
          <ButtonLink href="/signup?volver=/perfil" size="large" fullWidth variant="secondary">
            Crear una cuenta
          </ButtonLink>
        </>
      )}

      {authentication.status === "authenticated" && user !== null && (
        <>
          <Card as="section" className="account-profile" aria-label="Datos de la cuenta">
            <ListItem
              className="account-profile__identity"
              leading={
                <IconTile
                  icon={user.initials || <FiUser />}
                  tone="brand-solid"
                  size="large"
                  shape="circle"
                />
              }
              title={user.displayName}
              description={user.email}
            />
            <dl className="account-profile__details">
              <div>
                <dt>Miembro desde</dt>
                <dd>{memberSinceFormatter.format(user.createdAt)}</dd>
              </div>
            </dl>
          </Card>
          {authentication.errorMessage && (
            <Notice tone="danger" role="alert">{authentication.errorMessage}</Notice>
          )}
          <Button
            size="large"
            fullWidth
            variant="secondary"
            leadingIcon={<FiLogOut />}
            isLoading={authentication.pendingAction === "logout"}
            onClick={(): void => {
              void authentication
                .logout()
                .then((): void => router.replace("/"))
                .catch((): void => undefined);
            }}
          >
            Cerrar sesión
          </Button>
          <Button
            size="large"
            fullWidth
            variant="ghost"
            leadingIcon={<FiShield />}
            isLoading={authentication.pendingAction === "logout-all"}
            onClick={(): void => {
              void authentication.logoutAll().catch((): void => undefined);
            }}
          >
            Cerrar sesión en todos los dispositivos
          </Button>
        </>
      )}
    </AppScreen>
  );
}
