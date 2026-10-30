"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FiAward, FiDownload, FiLogIn, FiLogOut, FiShield, FiSmartphone, FiUser } from "react-icons/fi";
import { AssistantSettingsCard } from "@/modules/assistant/presentation/components/AssistantSettingsCard";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { DeleteAccountSection } from "@/modules/authentication/presentation/components/DeleteAccountSection";
import { LegalLinks } from "@/shared/components/LegalLinks";
import { useCommunity } from "@/modules/community/presentation/hooks/useCommunity";
import { describeAccessibilityProfiles } from "@/modules/navigation/domain/models/AccessibilityProfile";
import { getAccessibilityNeedsIcon } from "@/modules/navigation/presentation/accessibilityProfileIcons";
import { useNavigationSession } from "@/modules/navigation/presentation/hooks/useNavigationSession";
import { ContrastMode, TextSize } from "../../domain/models/UserPreferences";
import { usePreferences } from "../hooks/usePreferences";
import { AppScreen } from "@/shared/components/AppScreen";
import { Brand } from "@/shared/components/Brand";
import { Button, ButtonLink } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { CheckboxField } from "@/shared/components/CheckboxField";
import { ChoiceGroup, ChoiceOption } from "@/shared/components/ChoiceGroup";
import { IconTile } from "@/shared/components/IconTile";
import { LinkCard } from "@/shared/components/LinkCard";
import { ListItem } from "@/shared/components/ListItem";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { useInstallPrompt } from "@/shared/hooks/useInstallPrompt";

const textSizeOptions: readonly ChoiceOption<TextSize>[] = [
  { value: "standard", label: "Estándar" },
  { value: "large", label: "Grande" },
  { value: "extra-large", label: "Muy grande" },
];

const contrastOptions: readonly ChoiceOption<ContrastMode>[] = [
  { value: "standard", label: "Estándar" },
  { value: "high", label: "Alto" },
];

const memberSinceFormatter = new Intl.DateTimeFormat("es-ES", { dateStyle: "long" });

export function ProfileScreen(): React.JSX.Element {
  const authentication = useAuthentication();
  const community = useCommunity();
  const { preferences, setTextSize, setContrast, setSpokenGuidance, resetWelcomeForThisVisit } = usePreferences();
  const router = useRouter();
  const { preferredProfiles } = useNavigationSession();
  const installPrompt = useInstallPrompt();
  const user = authentication.user;
  const wasAccountDeleted = useSearchParams().get("cuenta") === "eliminada" && user === null;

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

      {wasAccountDeleted && (
        <Notice tone="neutral" role="status" title="Tu cuenta se ha eliminado">
          Hemos borrado tu cuenta y los datos vinculados a ella, y también tus necesidades
          y el borrador de reporte de este navegador.
        </Notice>
      )}

      <LinkCard
        href="/necesidades?volver=/perfil"
        tone="soft"
        icon={getAccessibilityNeedsIcon(preferredProfiles)}
        title="Mis necesidades"
        description={
          preferredProfiles.length === 0
            ? "Sin elegir · elegir ahora"
            : `${describeAccessibilityProfiles(preferredProfiles)} · editar`
        }
      />

      <h2 className="section-title">Preferencias de la interfaz</h2>
      <Card className="settings-card">
        <ChoiceGroup
          name="text-size"
          legend="Tamaño del texto"
          hint="Se aplica a todas las pantallas de este dispositivo."
          options={textSizeOptions}
          value={preferences.textSize}
          onChange={setTextSize}
        />
      </Card>
      <Card className="settings-card">
        <ChoiceGroup
          name="contrast"
          legend="Contraste"
          hint="El contraste alto oscurece los textos secundarios y los bordes, y subraya los enlaces."
          options={contrastOptions}
          value={preferences.contrast}
          onChange={setContrast}
        />
      </Card>
      <Card className="settings-card">
        <CheckboxField
          label="Leer en voz alta las indicaciones durante la navegación"
          checked={preferences.spokenGuidance}
          onChange={(event): void => setSpokenGuidance(event.currentTarget.checked)}
        />
        <p className="ui-field__hint">
          Usa la voz de tu móvil: giros, cruces, si te sales de la ruta y la llegada. No se envía nada a internet.
        </p>
      </Card>
      <AssistantSettingsCard />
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

      <h2 className="section-title">Cuenta y privacidad</h2>
      {authentication.status === "restoring" && (
        <div className="account-loading" role="status">
          <span className="ui-spinner" aria-hidden="true" />
          Recuperando tu sesión…
        </div>
      )}

      {authentication.status === "unauthenticated" && (
        <>
          <p className="screen-lead">
            Con una cuenta guardas tus preferencias y puedes reportar obstáculos.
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
          <LinkCard
            href="/perfil/reputacion"
            icon={<FiAward />}
            title="Reputación comunitaria"
            description={
              community.profile === null
                ? "Consulta tu nivel y tus aportaciones"
                : `${Math.round(community.profile.score)} de 100 · ver detalle`
            }
          />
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
                .then((): void => {
                  resetWelcomeForThisVisit();
                  router.replace("/bienvenida");
                })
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
          <DeleteAccountSection />
        </>
      )}
      <LegalLinks />
    </AppScreen>
  );
}
