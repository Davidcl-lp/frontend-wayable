"use client";

import { useState, useSyncExternalStore } from "react";
import { FiCheckCircle, FiCopy, FiShare2 } from "react-icons/fi";
import { TbRoute } from "react-icons/tb";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Button, ButtonLink } from "@/shared/components/Button";
import { IconTile } from "@/shared/components/IconTile";
import { ListItem } from "@/shared/components/ListItem";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { TextField } from "@/shared/components/TextField";
import { describeAccessibilityProfiles } from "../../domain/models/AccessibilityProfile";
import { MissingRouteState } from "../components/MissingRouteState";
import { useNavigationSession } from "../hooks/useNavigationSession";
import { formatDistance } from "../utils/formatRouteMetrics";
import { createRouteShareUrl } from "../utils/routeShareLink";

type ShareFeedback = "idle" | "copied" | "failed";

function subscribeToNothing(): () => void {
  return (): void => undefined;
}

export function ShareRouteScreen(): React.JSX.Element {
  const { controller } = useNavigationSession();
  const { origin, destination, routePath } = controller;
  const baseUrl = useSyncExternalStore(
    subscribeToNothing,
    (): string | null => window.location.origin,
    (): string | null => null,
  );
  const canUseShareSheet = useSyncExternalStore(
    subscribeToNothing,
    (): boolean => typeof navigator.share === "function",
    (): boolean => false,
  );
  const [feedback, setFeedback] = useState<ShareFeedback>("idle");

  if (origin === null || destination === null || routePath === null) {
    return <MissingRouteState screenTitle="Compartir ruta" />;
  }

  const profiles = routePath?.accessibility.profiles ?? [];
  const shareUrl =
    baseUrl === null
      ? ""
      : createRouteShareUrl(baseUrl, { origin, destination, profiles });
  const journey = `${origin.label} → ${destination.label}`;

  async function copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setFeedback("copied");
    } catch {
      setFeedback("failed");
    }
  }

  async function openShareSheet(): Promise<void> {
    try {
      await navigator.share({ title: `Ruta Wayable: ${journey}`, url: shareUrl });
    } catch {
    }
  }

  return (
    <AppScreen
      showTabs
      header={<AppHeader title="Compartir ruta" backHref="/recorrido" />}
      contentClassName="screen-stack screen-stack--spacious"
    >
      <span className="screen-hero-icon" aria-hidden="true">
        <FiShare2 />
      </span>
      <PageIntro title="Un camino para compartir." />
      <div className="ui-card ui-card--soft">
        <ListItem
          leading={<IconTile icon={<TbRoute />} />}
          title={journey}
          description={`${formatDistance(routePath.distanceMeters)} · ${describeAccessibilityProfiles(profiles).toLocaleLowerCase("es")}`}
        />
      </div>
      <p className="screen-lead">
        Comparte el origen, el destino y las preferencias de esta ruta.
      </p>
      <TextField
        id="route-share-link"
        label="Enlace de la ruta"
        value={shareUrl}
        readOnly
        onFocus={(event): void => event.currentTarget.select()}
      />
      <div aria-live="polite">
        {feedback === "copied" && (
          <Notice tone="brand" title="Enlace copiado" icon={<FiCheckCircle />}>
            Ya puedes pegarlo y compartirlo.
          </Notice>
        )}
        {feedback === "failed" && (
          <Notice tone="warning" title="No se pudo copiar">
            Selecciona el enlace y cópialo manualmente.
          </Notice>
        )}
      </div>
      <Button
        size="large"
        fullWidth
        leadingIcon={<FiCopy />}
        disabled={shareUrl === ""}
        onClick={(): void => {
          void copyLink();
        }}
      >
        Copiar enlace
      </Button>
      {canUseShareSheet && (
        <Button
          size="large"
          fullWidth
          variant="tonal"
          leadingIcon={<FiShare2 />}
          onClick={(): void => {
            void openShareSheet();
          }}
        >
          Compartir con otra aplicación
        </Button>
      )}
      <ButtonLink href="/recorrido" size="large" fullWidth variant="secondary">
        Volver
      </ButtonLink>
    </AppScreen>
  );
}
