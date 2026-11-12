"use client";

import {
  createContext,
  ReactNode,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { AssistantInputMode } from "@/modules/assistant/domain/models/AssistantInputMode";
import { VoicePreference } from "@/modules/assistant/domain/models/AssistantVoice";
import { AccessibilityProfileType } from "@/modules/navigation/domain/models/AccessibilityProfile";
import { createPreferencesDependencies } from "../../composition/createPreferencesDependencies";
import {
  ContrastMode,
  defaultUserPreferences,
  TextSize,
  UserPreferences,
} from "../../domain/models/UserPreferences";

export interface PreferencesContextValue {
  readonly preferences: UserPreferences;
  readonly isLoaded: boolean;
  setAccessibilityProfiles(profiles: readonly AccessibilityProfileType[]): void;
  setTextSize(textSize: TextSize): void;
  setContrast(contrast: ContrastMode): void;
  readonly hasSeenWelcomeThisVisit: boolean;
  completeWelcome(): void;
  resetWelcomeForThisVisit(): void;
  setVoiceAssistantConsent(consent: boolean): void;
  setVoiceAssistantAutoStart(autoStart: boolean): void;
  setSpokenGuidance(spokenGuidance: boolean): void;
  setAssistantVoice(voice: VoicePreference): void;
  setAssistantInputMode(mode: AssistantInputMode): void;
}

export const PreferencesContext = createContext<PreferencesContextValue | undefined>(
  undefined,
);

const { preferencesService, welcomeVisitStore } = createPreferencesDependencies();
const welcomeListeners = new Set<() => void>();

function subscribeToWelcome(listener: () => void): () => void {
  welcomeListeners.add(listener);
  return (): void => {
    welcomeListeners.delete(listener);
  };
}

function setWelcomeSeen(seen: boolean): void {
  welcomeVisitStore.setSeen(seen);
  welcomeListeners.forEach((listener: () => void): void => listener());
}
const listeners = new Set<() => void>();
let currentPreferences: UserPreferences | null = null;

function readPreferences(): UserPreferences {
  currentPreferences ??= preferencesService.load();
  return currentPreferences;
}

function readServerPreferences(): UserPreferences {
  return defaultUserPreferences;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return (): void => {
    listeners.delete(listener);
  };
}

function updatePreferences(change: Partial<UserPreferences>): void {
  currentPreferences = preferencesService.update(readPreferences(), change);
  listeners.forEach((listener: () => void): void => listener());
}

export interface PreferencesProviderProps {
  readonly children: ReactNode;
}

export function PreferencesProvider({
  children,
}: PreferencesProviderProps): React.JSX.Element {
  const preferences = useSyncExternalStore(subscribe, readPreferences, readServerPreferences);
  const isLoaded = useSyncExternalStore(subscribe, (): boolean => true, (): boolean => false);
  const hasSeenWelcomeThisVisit = useSyncExternalStore(
    subscribeToWelcome,
    (): boolean => welcomeVisitStore.hasSeen(),
    (): boolean => true,
  );

  useEffect((): void => {
    document.documentElement.dataset.textSize = preferences.textSize;
  }, [preferences.textSize]);

  useEffect((): void => {
    document.documentElement.dataset.contrast = preferences.contrast;
  }, [preferences.contrast]);

  const value = useMemo<PreferencesContextValue>(
    (): PreferencesContextValue => ({
      preferences,
      isLoaded,
      setAccessibilityProfiles: (
        accessibilityProfiles: readonly AccessibilityProfileType[],
      ): void => updatePreferences({ accessibilityProfiles }),
      setTextSize: (textSize: TextSize): void => updatePreferences({ textSize }),
      setContrast: (contrast: ContrastMode): void => updatePreferences({ contrast }),
      hasSeenWelcomeThisVisit,
      completeWelcome: (): void => {
        setWelcomeSeen(true);
        updatePreferences({ hasCompletedWelcome: true });
      },
      resetWelcomeForThisVisit: (): void => setWelcomeSeen(false),
      setVoiceAssistantConsent: (voiceAssistantConsent: boolean): void =>
        updatePreferences(
          voiceAssistantConsent
            ? { voiceAssistantConsent }
            : { voiceAssistantConsent, voiceAssistantAutoStart: false },
        ),
      setVoiceAssistantAutoStart: (voiceAssistantAutoStart: boolean): void =>
        updatePreferences({ voiceAssistantAutoStart }),
      setSpokenGuidance: (spokenGuidance: boolean): void => updatePreferences({ spokenGuidance }),
      setAssistantVoice: (assistantVoice: VoicePreference): void => updatePreferences({ assistantVoice }),
      setAssistantInputMode: (assistantInputMode: AssistantInputMode): void =>
        updatePreferences({ assistantInputMode }),
    }),
    [hasSeenWelcomeThisVisit, isLoaded, preferences],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
