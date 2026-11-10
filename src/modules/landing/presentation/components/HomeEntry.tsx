"use client";

import { ReactNode } from "react";
import { ExploreScreen } from "@/modules/navigation/presentation/screens/ExploreScreen";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";

export interface HomeEntryProps {
  readonly landing: ReactNode;
}

const desktopQuery = "(min-width: 960px)";
const standaloneQuery = "(display-mode: standalone)";

export function HomeEntry({ landing }: HomeEntryProps): React.JSX.Element {
  const isDesktop = useMediaQuery(desktopQuery, true);
  const isStandalone = useMediaQuery(standaloneQuery, false);

  if (isDesktop && !isStandalone) {
    return <div className="home-entry__landing">{landing}</div>;
  }

  return <ExploreScreen />;
}
