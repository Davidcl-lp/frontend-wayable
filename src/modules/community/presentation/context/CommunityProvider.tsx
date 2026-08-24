"use client";

import { createContext, ReactNode, useMemo } from "react";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import {
  CommunityDependencies,
  createCommunityDependencies,
} from "../../composition/createCommunityDependencies";
import {
  CommunityController,
  useCommunityController,
} from "../hooks/useCommunityController";

export const CommunityContext = createContext<CommunityController | undefined>(undefined);

export interface CommunityProviderProps {
  readonly children: ReactNode;
}

export function CommunityProvider({ children }: CommunityProviderProps): React.JSX.Element {
  const authentication = useAuthentication();
  const dependencies = useMemo<CommunityDependencies>(
    (): CommunityDependencies => createCommunityDependencies(),
    [],
  );
  const controller = useCommunityController(dependencies, authentication.accessToken);

  return <CommunityContext.Provider value={controller}>{children}</CommunityContext.Provider>;
}
