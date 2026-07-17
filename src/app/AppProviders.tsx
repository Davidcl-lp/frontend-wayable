"use client";

import { ReactNode } from "react";
import { AuthenticationProvider } from "@/modules/authentication/presentation/context/AuthenticationProvider";

export interface AppProvidersProps {
  readonly children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps): React.JSX.Element {
  return (
    <AuthenticationProvider>
      {children}
    </AuthenticationProvider>
  );
}
