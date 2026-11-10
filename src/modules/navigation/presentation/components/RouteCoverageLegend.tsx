import { RoutePath } from "../../domain/models/RoutePath";

export interface RouteCoverageLegendProps {
  readonly routePath: RoutePath;
}

export function RouteCoverageLegend({ routePath }: RouteCoverageLegendProps): React.JSX.Element | null {
  const runs = routePath.coverageRuns();
  if (runs.length === 0) return null;
  const hasStretchesWithoutData = runs.some((run): boolean => !run.hasData);

  return (
    <ul className="route-coverage-legend" aria-label="Leyenda de la ruta">
      <li>
        <span className="route-coverage-legend__swatch route-coverage-legend__swatch--data" aria-hidden="true" />
        Con datos de accesibilidad
      </li>
      {hasStretchesWithoutData && (
        <li>
          <span className="route-coverage-legend__swatch route-coverage-legend__swatch--no-data" aria-hidden="true" />
          Sin datos: ve con cuidado
        </li>
      )}
    </ul>
  );
}
