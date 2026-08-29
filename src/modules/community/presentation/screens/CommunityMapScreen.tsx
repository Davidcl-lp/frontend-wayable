"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect } from "react";
import { FiPlus } from "react-icons/fi";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { ButtonLink } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import { PhysicalObstacle } from "../../domain/models/CommunityModels";
import { useCommunity } from "../hooks/useCommunity";
import { getObstacleTypeLabel, obstacleStatusPresentation } from "../obstaclePresentation";
import { CommunityObstacleMapProps } from "../components/CommunityObstacleMap";

const CommunityObstacleMap = dynamic<CommunityObstacleMapProps>(
  () => import("../components/CommunityObstacleMap").then((module) => module.CommunityObstacleMap),
  { ssr: false },
);

const canariasBounds = { south: 28.08, west: -15.48, north: 28.16, east: -15.39 };

export function CommunityMapScreen(): React.JSX.Element {
  const community = useCommunity();
  const { refresh } = community;

  useEffect((): void => {
    void refresh(canariasBounds);
  }, [refresh]);

  return (
    <AppScreen header={<AppHeader title="Comunidad" backHref="/" />} contentClassName="screen-stack">
      <CommunityObstacleMap obstacles={community.obstacles} />
      <ButtonLink href="/comunidad/reportar" leadingIcon={<FiPlus />} fullWidth>
        Reportar obstáculo
      </ButtonLink>
      {community.errorMessage && <Notice tone="danger">{community.errorMessage}</Notice>}
      <ul>
        {community.obstacles.map((obstacle: PhysicalObstacle) => (
          <li key={obstacle.id}>
            <Link href={`/comunidad/obstaculo/${obstacle.id}`}>
              {getObstacleTypeLabel(obstacle.type)} · {obstacleStatusPresentation[obstacle.status].label}
            </Link>
            <p>{obstacle.description}</p>
          </li>
        ))}
      </ul>
    </AppScreen>
  );
}
