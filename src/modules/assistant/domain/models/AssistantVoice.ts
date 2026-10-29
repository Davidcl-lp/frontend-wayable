export const assistantVoices = ["marin", "cedar", "coral", "nova", "sage"] as const;

export type AssistantVoice = (typeof assistantVoices)[number];

export type VoicePreference = AssistantVoice | "device";

export const voicePreferences: readonly VoicePreference[] = [...assistantVoices, "device"];

export const voicePreferenceLabels: Readonly<Record<VoicePreference, string>> = {
  marin: "Marin",
  cedar: "Cedar",
  coral: "Coral",
  nova: "Nova",
  sage: "Sage",
  device: "Voz del móvil (sin internet)",
};

export function isVoicePreference(value: unknown): value is VoicePreference {
  return voicePreferences.some((voice: VoicePreference): boolean => voice === value);
}
