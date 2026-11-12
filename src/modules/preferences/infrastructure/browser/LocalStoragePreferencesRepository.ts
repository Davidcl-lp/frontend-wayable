import { isAssistantInputMode } from "@/modules/assistant/domain/models/AssistantInputMode";
import { isVoicePreference } from "@/modules/assistant/domain/models/AssistantVoice";
import { PreferencesRepository } from "../../application/repositories/PreferencesRepository";
import { normalizeAccessibilityProfiles } from "@/modules/navigation/domain/models/AccessibilityProfile";
import {
  defaultUserPreferences,
  isContrastMode,
  isTextSize,
  UserPreferences,
} from "../../domain/models/UserPreferences";

const storageKey = "wayable.preferences.v1";

export class LocalStoragePreferencesRepository implements PreferencesRepository {
  public read(): UserPreferences {
    if (typeof window === "undefined") return defaultUserPreferences;

    try {
      const storedValue = window.localStorage.getItem(storageKey);
      return storedValue === null
        ? defaultUserPreferences
        : parsePreferences(JSON.parse(storedValue));
    } catch {
      return defaultUserPreferences;
    }
  }

  public save(preferences: UserPreferences): void {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch {
    }
  }
}

function parsePreferences(value: unknown): UserPreferences {
  if (typeof value !== "object" || value === null) return defaultUserPreferences;
  const record = value as Record<string, unknown>;

  return {
    accessibilityProfiles: normalizeAccessibilityProfiles(
      Array.isArray(record.accessibilityProfiles)
        ? record.accessibilityProfiles
        : // Stored before several profiles could be combined.
          [record.accessibilityProfile],
    ),
    textSize: isTextSize(record.textSize) ? record.textSize : "standard",
    contrast: isContrastMode(record.contrast) ? record.contrast : "standard",
    hasCompletedWelcome: record.hasCompletedWelcome === true,
    voiceAssistantConsent: record.voiceAssistantConsent === true,
    voiceAssistantAutoStart: record.voiceAssistantAutoStart === true,
    spokenGuidance: record.spokenGuidance === true,
    assistantVoice: isVoicePreference(record.assistantVoice) ? record.assistantVoice : "marin",
    assistantInputMode: isAssistantInputMode(record.assistantInputMode) ? record.assistantInputMode : "live",
  };
}
