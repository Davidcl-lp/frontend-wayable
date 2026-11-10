"use client";

import Image from "next/image";
import { FiCheck, FiClock, FiInfo, FiLogIn, FiMapPin, FiSlash, FiX } from "react-icons/fi";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Badge } from "@/shared/components/Badge";
import { Button, ButtonLink } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { ProgressBar } from "@/shared/components/ProgressBar";
import { ObstacleVoteValue, PhysicalObstacle } from "../../domain/models/CommunityModels";
import { useCommunity } from "../hooks/useCommunity";
import {
  formatRelativeDay,
  getObstacleFacts,
  getObstacleSideLabel,
  getObstacleTypeLabel,
  ObstacleFact,
  obstaclePermanenceLabels,
  obstacleStatusPresentation,
} from "../obstaclePresentation";

export interface ObstacleDetailScreenProps {
  readonly obstacleId: string;
}

export function ObstacleDetailScreen({ obstacleId }: ObstacleDetailScreenProps): React.JSX.Element {
  const community = useCommunity();
  const obstacle = community.findObstacle(obstacleId);

  return (
    <AppScreen
      showTabs
      header={<AppHeader title="Obstáculo" backHref="/comunidad" />}
      contentClassName="screen-stack"
    >
      {obstacle === null ? (
        <>
          <PageIntro
            title="No encontramos este obstáculo."
            description="Puede que ya no esté en la zona del mapa cargada. Vuelve al mapa para buscarlo."
          />
          <ButtonLink href="/comunidad" size="large" fullWidth>
            Volver al mapa
          </ButtonLink>
        </>
      ) : (
        <ObstacleDetail obstacle={obstacle} />
      )}
    </AppScreen>
  );
}

function ObstacleDetail({ obstacle }: { readonly obstacle: PhysicalObstacle }): React.JSX.Element {
  const authentication = useAuthentication();
  const community = useCommunity();
  const status = obstacleStatusPresentation[obstacle.status];
  const isAuthenticated = authentication.status === "authenticated";
  const isOwnObstacle = authentication.user?.id === obstacle.authorId;
  const currentVote = obstacle.votes.currentUserVote;
  const confidencePercentage = Math.round(obstacle.confidence * 100);
  const evidenceImageUrl = obstacle.evidenceImageUrls[0];

  function vote(value: ObstacleVoteValue): void {
    void community.vote(obstacle.id, value);
  }

  return (
    <>
      <div className="badge-row">
        <Badge tone={status.tone} icon={status.icon}>{status.label}</Badge>
        <Badge tone="neutral" icon={<FiClock />}>{obstaclePermanenceLabels[obstacle.permanence]}</Badge>
      </div>
      <h1 className="screen-title">{getObstacleTypeLabel(obstacle.type)}</h1>
      <p className="icon-line">
        <FiMapPin aria-hidden="true" />
        {getObstacleSideLabel(obstacle.affectedSide)} · ajustado a {Math.round(obstacle.snapDistanceMeters)} m del camino
      </p>

      {evidenceImageUrl && (
        <Image
          src={evidenceImageUrl}
          alt="Fotografía aportada del obstáculo"
          className="obstacle-evidence"
          width={800}
          height={480}
          unoptimized
        />
      )}
      <p className="obstacle-description">{obstacle.description}</p>

      <dl className="fact-grid">
        {getObstacleFacts(obstacle).map((fact: ObstacleFact): React.JSX.Element => (
          <div key={fact.label} className="fact-grid__item">
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className="obstacle-confidence">
        <ProgressBar
          label="Confianza comunitaria"
          value={confidencePercentage}
          tone={status.tone === "brand" ? "brand" : "warning"}
        />
        <p className="screen-note">
          {obstacle.votes.confirmPresent} dicen que sigue ahí · {obstacle.votes.confirmResolved} que ya
          no está · {obstacle.votes.rejectInaccurate} que es incorrecto
        </p>
      </div>

      {obstacle.status === "pending" && (
        <Notice tone="warning" icon={<FiInfo />}>
          Mientras esté pendiente, las rutas lo penalizan y avisan, pero no lo evitan por completo.
        </Notice>
      )}

      {isAuthenticated && !isOwnObstacle && (
        <div className="obstacle-votes" role="group" aria-labelledby="obstacle-votes-title">
          <h2 id="obstacle-votes-title" className="section-title">¿Qué observaste?</h2>
          <Button
            size="large"
            fullWidth
            leadingIcon={<FiCheck />}
            aria-pressed={currentVote === "confirm_present"}
            disabled={community.isLoading}
            onClick={(): void => vote("confirm_present")}
          >
            Sigue ahí
          </Button>
          <div className="action-pair">
            <Button
              size="large"
              variant="secondary"
              leadingIcon={<FiSlash />}
              aria-pressed={currentVote === "confirm_resolved"}
              disabled={community.isLoading}
              onClick={(): void => vote("confirm_resolved")}
            >
              Ya no está
            </Button>
            <Button
              size="large"
              variant="secondary"
              leadingIcon={<FiX />}
              aria-pressed={currentVote === "reject_inaccurate"}
              disabled={community.isLoading}
              onClick={(): void => vote("reject_inaccurate")}
            >
              Es incorrecto
            </Button>
          </div>
          {currentVote && (
            <Button
              variant="ghost"
              size="small"
              fullWidth
              disabled={community.isLoading}
              onClick={(): void => {
                void community.removeVote(obstacle.id);
              }}
            >
              Retirar mi valoración
            </Button>
          )}
        </div>
      )}
      {isOwnObstacle && <Notice tone="neutral">No puedes valorar tu propia aportación.</Notice>}
      {!isAuthenticated && (
        <ButtonLink
          href={`/login?volver=/comunidad/obstaculo/${encodeURIComponent(obstacle.id)}`}
          size="large"
          fullWidth
          leadingIcon={<FiLogIn />}
        >
          Inicia sesión para valorar este obstáculo
        </ButtonLink>
      )}
      {community.errorMessage && <Notice tone="danger" role="alert">{community.errorMessage}</Notice>}

      <p className="screen-footnote">
        Aportado por <strong>{obstacle.authorDisplayName}</strong> · observado {formatRelativeDay(obstacle.observedAt)}
      </p>
    </>
  );
}
