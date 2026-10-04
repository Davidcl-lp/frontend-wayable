"use client";

import { FiAlertTriangle, FiCheckCircle, FiMap, FiShare2 } from "react-icons/fi";
import { TbListDetails } from "react-icons/tb";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Badge } from "@/shared/components/Badge";
import { ButtonLink } from "@/shared/components/Button";
import { LinkCard } from "@/shared/components/LinkCard";
import { Notice } from "@/shared/components/Notice";
import { describeAccessibilityProfiles } from "../../domain/models/AccessibilityProfile";
import { RouteCoverageLegend } from "../components/RouteCoverageLegend";
import { LazyNavigationMap } from "../components/LazyNavigationMap";
import { MissingRouteState } from "../components/MissingRouteState";
import { useNavigationSession } from "../hooks/useNavigationSession";
import { routeWarningLabels } from "../routeWarningLabels";
import { buildRouteDirections } from "../utils/buildRouteDirections";
import { formatDistance, formatDuration } from "../utils/formatRouteMetrics";

const visibleWarningCount = 3;

export function RouteOverviewScreen(): React.JSX.Element {
  const { controller } = useNavigationSession();
  const { origin, destination, routePath } = controller;

  if (origin === null || destination === null || routePath === null) {
    return <MissingRouteState screenTitle="Tu recorrido" />;
  }

  const needsLabel = describeAccessibilityProfiles(routePath.accessibility.profiles);
  const coveragePercentage = Math.round(routePath.accessibility.dataCoverage * 100);
  const warnings = routePath.accessibility.warningCodes;
  const directions = buildRouteDirections(origin, destination, routePath);
  const hasIncompleteData = warnings.length > 0 || coveragePercentage < 100;

  return (
    <AppScreen showTabs header={<AppHeader title="Tu recorrido" backHref="/planificar" />}>
      <div className="map-card map-card--route">
        <LazyNavigationMap
          label="Mapa del recorrido"
          origin={origin}
          destination={destination}
          routePath={routePath}
          showZoomControl={false}
        />
      </div>
      <RouteCoverageLegend routePath={routePath} />

      <section className="screen-stack route-overview" aria-labelledby="route-overview-title">
        <Badge icon={<FiCheckCircle />}>Según tus preferencias</Badge>
        <h1 id="route-overview-title" className="route-overview__journey">
          {origin.label} <span aria-hidden="true">→</span>
          <span className="sr-only">hasta</span> {destination.label}
        </h1>
        <p className="route-overview__metrics">
          <strong>{formatDistance(routePath.distanceMeters)}</strong>
          <span>{formatDuration(routePath.estimatedDurationSeconds)} aprox.</span>
        </p>
        <p className="route-overview__profile">
          {needsLabel} · {coveragePercentage} % de los tramos con datos de accesibilidad
        </p>

        {hasIncompleteData && (
          <Notice tone="warning" title="Información incompleta" icon={<FiAlertTriangle />}>
            {warnings.length === 0 ? (
              <span>Algunos tramos no tienen datos de accesibilidad verificados.</span>
            ) : (
              <ul className="route-overview__warnings">
                {warnings.slice(0, visibleWarningCount).map((warning): React.JSX.Element => (
                  <li key={warning}>{routeWarningLabels[warning]}</li>
                ))}
                {warnings.length > visibleWarningCount && (
                  <li>Consulta el resto en las indicaciones.</li>
                )}
              </ul>
            )}
          </Notice>
        )}

        <LinkCard
          href="/recorrido/indicaciones"
          icon={<TbListDetails />}
          title="Ver indicaciones en lista"
          description={`${directions.length} pasos · consulta el detalle del trayecto`}
        />

        <div className="action-pair">
          <ButtonLink href="/navegacion" size="large" leadingIcon={<FiMap />}>
            Ver mapa
          </ButtonLink>
          <ButtonLink href="/recorrido/compartir" size="large" variant="secondary" leadingIcon={<FiShare2 />}>
            Compartir
          </ButtonLink>
        </div>
      </section>
    </AppScreen>
  );
}
