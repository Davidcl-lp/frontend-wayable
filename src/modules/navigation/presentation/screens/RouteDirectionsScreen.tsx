"use client";

import { ReactNode } from "react";
import { FiAlertTriangle, FiArrowUpRight, FiMapPin } from "react-icons/fi";
import { TbRoute } from "react-icons/tb";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Badge } from "@/shared/components/Badge";
import { ButtonLink } from "@/shared/components/Button";
import { PageIntro } from "@/shared/components/PageIntro";
import { joinClassNames } from "@/shared/utils/joinClassNames";
import { MissingRouteState } from "../components/MissingRouteState";
import { useNavigationSession } from "../hooks/useNavigationSession";
import {
  buildRouteDirections,
  RouteDirection,
  RouteDirectionKind,
} from "../utils/buildRouteDirections";

const directionIcons: Readonly<Record<RouteDirectionKind, ReactNode>> = {
  depart: <FiArrowUpRight />,
  follow: <TbRoute />,
  arrive: <FiMapPin />,
  caution: <FiAlertTriangle />,
};

export function RouteDirectionsScreen(): React.JSX.Element {
  const { controller } = useNavigationSession();
  const { origin, destination, routePath } = controller;

  if (origin === null || destination === null || routePath === null) {
    return <MissingRouteState screenTitle="Indicaciones" />;
  }

  const directions = buildRouteDirections(origin, destination, routePath);

  return (
    <AppScreen
      showTabs
      header={<AppHeader title="Indicaciones" backHref="/recorrido" />}
      contentClassName="screen-stack"
      footer={
        <ButtonLink href="/recorrido" size="large" fullWidth>
          Volver al recorrido
        </ButtonLink>
      }
    >
      <Badge>Recorrido según tu perfil</Badge>
      <PageIntro
        title="El camino, paso a paso."
        description={`${origin.label} → ${destination.label}`}
      />
      <ol className="direction-list">
        {directions.map((direction: RouteDirection, index: number): React.JSX.Element => (
          <li
            key={`${direction.kind}-${index}`}
            className={joinClassNames(
              "direction-card",
              direction.kind === "caution" && "direction-card--caution",
            )}
          >
            <span className="direction-card__icon" aria-hidden="true">
              {directionIcons[direction.kind]}
            </span>
            <span className="direction-card__copy">
              <strong>{direction.title}</strong>
              <small>{direction.description}</small>
            </span>
          </li>
        ))}
      </ol>
    </AppScreen>
  );
}
