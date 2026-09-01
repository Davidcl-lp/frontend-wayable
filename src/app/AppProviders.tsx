"use client";

import { ReactNode } from "react";
import { AuthenticationProvider } from "@/modules/authentication/presentation/context/AuthenticationProvider";
import { CommunityProvider } from "@/modules/community/presentation/context/CommunityProvider";

export interface AppProvidersProps {
  readonly children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps): React.JSX.Element {
  return (
    <AuthenticationProvider>
      <CommunityProvider>{children}</CommunityProvider>
    </AuthenticationProvider>
  );
}
