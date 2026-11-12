export const assistantInputModes = ["live", "dictation", "text"] as const;

export type AssistantInputMode = (typeof assistantInputModes)[number];

export const assistantInputModeLabels: Readonly<Record<AssistantInputMode, string>> = {
  live: "Directo",
  dictation: "Dictado",
  text: "Escribir",
};

export function isAssistantInputMode(value: unknown): value is AssistantInputMode {
  return assistantInputModes.some((mode: AssistantInputMode): boolean => mode === value);
}
