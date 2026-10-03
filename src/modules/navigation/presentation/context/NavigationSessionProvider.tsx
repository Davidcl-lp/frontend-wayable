"use client";

import { createContext, ReactNode, useCallback, useEffect, useMemo } from "react";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { usePreferences } from "@/modules/preferences/presentation/hooks/usePreferences";
import {
  createNavigationDependencies,
  NavigationDependencies,
} from "../../composition/createNavigationDependencies";
import {
  AccessibilityProfileType,
  normalizeAccessibilityProfiles,
} from "../../domain/models/AccessibilityProfile";
import {
  NavigationController,
  useNavigationController,
} from "../hooks/useNavigationController";

export interface NavigationSessionValue {
  readonly controller: NavigationController;
  readonly dependencies: NavigationDependencies;
  readonly preferredProfiles: readonly AccessibilityProfileType[];
  readonly accountStoresProfiles: boolean;
  saveAccessibilityProfiles(
    profiles: readonly AccessibilityProfileType[],
    options: AccessibilityProfilesSaveOptions,
  ): Promise<void>;
}

export interface AccessibilityProfilesSaveOptions {
  readonly storeInAccount: boolean;
}

export const NavigationSessionContext = createContext<NavigationSessionValue | undefined>(
  undefined,
);

export interface NavigationSessionProviderProps {
  readonly children: ReactNode;
}

export function NavigationSessionProvider({
  children,
}: NavigationSessionProviderProps): React.JSX.Element {
  const authentication = useAuthentication();
  const { preferences, setAccessibilityProfiles: storeProfilesOnDevice } = usePreferences();
  const dependencies = useMemo<NavigationDependencies>(
    (): NavigationDependencies => createNavigationDependencies(),
    [],
  );
  const controller = useNavigationController(dependencies);
  const { setAccessibilityProfiles } = controller;
  const { updateAccessibilityProfiles } = authentication;
  const accountProfiles = authentication.user?.accessibilityProfiles ?? [];
  const accountStoresProfiles = accountProfiles.length > 0;
  const preferredProfilesKey = (
    accountStoresProfiles ? accountProfiles : preferences.accessibilityProfiles
  ).join(",");
  const preferredProfiles = useMemo(
    (): readonly AccessibilityProfileType[] =>
      normalizeAccessibilityProfiles(preferredProfilesKey.split(",")),
    [preferredProfilesKey],
  );
  const isSignedIn = authentication.status === "authenticated";

  useEffect((): void => {
    setAccessibilityProfiles(preferredProfiles);
  }, [preferredProfiles, setAccessibilityProfiles]);

  const saveAccessibilityProfiles = useCallback(
    async (
      profiles: readonly AccessibilityProfileType[],
      options: AccessibilityProfilesSaveOptions,
    ): Promise<void> => {
      const normalizedProfiles = normalizeAccessibilityProfiles(profiles);
      if (isSignedIn && (options.storeInAccount || accountStoresProfiles)) {
        await updateAccessibilityProfiles(
          options.storeInAccount
            ? { accessibilityProfiles: normalizedProfiles, healthDataConsent: true }
            : { accessibilityProfiles: [], healthDataConsent: false },
        );
      }
      storeProfilesOnDevice(normalizedProfiles);
    },
    [accountStoresProfiles, isSignedIn, storeProfilesOnDevice, updateAccessibilityProfiles],
  );

  const value = useMemo<NavigationSessionValue>(
    (): NavigationSessionValue => ({
      controller,
      dependencies,
      preferredProfiles,
      accountStoresProfiles,
      saveAccessibilityProfiles,
    }),
    [accountStoresProfiles, controller, dependencies, preferredProfiles, saveAccessibilityProfiles],
  );

  return (
    <NavigationSessionContext.Provider value={value}>
      {children}
    </NavigationSessionContext.Provider>
  );
}
