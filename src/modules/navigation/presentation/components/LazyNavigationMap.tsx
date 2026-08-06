"use client";

import dynamic from "next/dynamic";
import { NavigationMapProps } from "./NavigationMap";

export const LazyNavigationMap = dynamic<NavigationMapProps>(
  (): Promise<typeof import("./NavigationMap").NavigationMap> =>
    import("./NavigationMap").then(
      (module): typeof module.NavigationMap => module.NavigationMap,
    ),
  {
    ssr: false,
    loading: (): React.JSX.Element => (
      <div className="map-loading" role="status">
        <span className="ui-spinner" aria-hidden="true" />
        Preparando el mapa…
      </div>
    ),
  },
);
