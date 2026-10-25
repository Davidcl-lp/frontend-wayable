"use client";

import { ReactNode } from "react";
import { AssistantEntryButton } from "@/modules/assistant/presentation/components/AssistantEntryButton";
import { AssistantLauncher } from "@/modules/assistant/presentation/components/AssistantLauncher";
import { AssistantOverlay } from "@/modules/assistant/presentation/components/AssistantOverlay";
import { AssistantProvider } from "@/modules/assistant/presentation/context/AssistantProvider";
import { AuthenticationProvider } from "@/modules/authentication/presentation/context/AuthenticationProvider";
import { CommunityProvider } from "@/modules/community/presentation/context/CommunityProvider";
import { NavigationSessionProvider } from "@/modules/navigation/presentation/context/NavigationSessionProvider";
import { PreferencesProvider } from "@/modules/preferences/presentation/context/PreferencesProvider";
import { AssistantEntryProvider, AssistantEntryVariant } from "@/shared/components/AssistantEntry";

function renderAssistantEntry(variant: AssistantEntryVariant): React.JSX.Element {
  return <AssistantEntryButton variant={variant} />;
}


export interface AppProvidersProps {
  readonly children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps): React.JSX.Element {
  return (
    <AuthenticationProvider>
      <PreferencesProvider>
        <NavigationSessionProvider>
          <CommunityProvider>
            <AssistantProvider>
                            <AssistantLauncher />
              <AssistantEntryProvider render={renderAssistantEntry}>{children}</AssistantEntryProvider>
              <AssistantOverlay />
            </AssistantProvider>
          </CommunityProvider>
        </NavigationSessionProvider>
      </PreferencesProvider>
    </AuthenticationProvider>
  );
}
