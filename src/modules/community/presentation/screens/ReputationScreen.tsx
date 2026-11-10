"use client";

import { FiAward, FiLogIn } from "react-icons/fi";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { ButtonLink } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { IconTile } from "@/shared/components/IconTile";
import { PageIntro } from "@/shared/components/PageIntro";
import { ProgressBar } from "@/shared/components/ProgressBar";
import { joinClassNames } from "@/shared/utils/joinClassNames";
import { CommunityProfile } from "../../domain/models/CommunityModels";
import { useCommunity } from "../hooks/useCommunity";
import { communityLevelLabels } from "../obstaclePresentation";

const levels: readonly CommunityProfile["level"][] = ["new", "contributor", "trusted", "expert"];
const weightFormatter = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function ReputationScreen(): React.JSX.Element {
  const authentication = useAuthentication();
  const { profile } = useCommunity();

  return (
    <AppScreen
      showTabs
      header={<AppHeader title="Reputación" backHref="/perfil" />}
      contentClassName="screen-stack"
    >
      <PageIntro title="Tu aportación" />
      {authentication.status === "unauthenticated" ? (
        <>
          <p className="screen-lead">Inicia sesión para ver cómo valora la comunidad tus aportaciones.</p>
          <ButtonLink href="/login?volver=/perfil/reputacion" size="large" fullWidth leadingIcon={<FiLogIn />}>
            Iniciar sesión
          </ButtonLink>
        </>
      ) : profile === null ? (
        <div className="account-loading" role="status">
          <span className="ui-spinner" aria-hidden="true" />
          Cargando reputación…
        </div>
      ) : (
        <ReputationDetails profile={profile} />
      )}
    </AppScreen>
  );
}

function ReputationDetails({ profile }: { readonly profile: CommunityProfile }): React.JSX.Element {
  const score = Math.round(profile.score);

  return (
    <>
      <Card as="section" tone="inverse" className="reputation-card" aria-label="Nivel comunitario">
        <div className="reputation-card__heading">
          <IconTile icon={<FiAward />} tone="brand" />
          <div>
            <small>Nivel</small>
            <strong>{communityLevelLabels[profile.level]}</strong>
          </div>
          <p className="reputation-card__score">
            <b>{score}</b>
            <small>de 100</small>
          </p>
        </div>
        <ProgressBar label="Reputación" value={score} valueText={`${score} de 100`} tone="inverse" hideLabel />
        <p>
          Tu valoración pesa {weightFormatter.format(profile.weight)}. El peso siempre está entre 0,75 y 1,50:
          ninguna cuenta decide sola.
        </p>
      </Card>

      <dl className="stat-grid">
        <div>
          <dt>obstáculos</dt>
          <dd>{profile.obstacleCount}</dd>
        </div>
        <div>
          <dt>valoraciones</dt>
          <dd>{profile.voteCount}</dd>
        </div>
      </dl>

      <ol className="level-steps" aria-label="Niveles de la comunidad">
        {levels.map((level): React.JSX.Element => (
          <li
            key={level}
            className={joinClassNames("level-step", level === profile.level && "level-step--current")}
            aria-current={level === profile.level ? "step" : undefined}
          >
            {communityLevelLabels[level]}
          </li>
        ))}
      </ol>

      <p className="screen-footnote">
        La reputación cambia al comprobarse una aportación, no al publicarla.
      </p>
    </>
  );
}
