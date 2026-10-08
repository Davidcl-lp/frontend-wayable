"use client";

import { ReactNode } from "react";
import { AuthenticationProvider } from "@/modules/authentication/presentation/context/AuthenticationProvider";
import { CommunityProvider } from "@/modules/community/presentation/context/CommunityProvider";
import { NavigationSessionProvider } from "@/modules/navigation/presentation/context/NavigationSessionProvider";
import { PreferencesProvider } from "@/modules/preferences/presentation/context/PreferencesProvider";

export interface AppProvidersProps {
  readonly children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps): React.JSX.Element {
  return (
    <AuthenticationProvider>
      <PreferencesProvider>
        <NavigationSessionProvider>
          <CommunityProvider>{children}</CommunityProvider>
        </NavigationSessionProvider>
      </PreferencesProvider>
    </AuthenticationProvider>
  );
}
