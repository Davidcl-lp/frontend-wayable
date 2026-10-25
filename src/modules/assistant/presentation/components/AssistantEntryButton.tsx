"use client";

import { AssistantEntryVariant } from "@/shared/components/AssistantEntry";
import { PioMascot } from "@/shared/components/PioMascot";
import { joinClassNames } from "@/shared/utils/joinClassNames";
import { useAssistant } from "../hooks/useAssistant";

export interface AssistantEntryButtonProps {
  readonly variant: AssistantEntryVariant;
}

export function AssistantEntryButton({ variant }: AssistantEntryButtonProps): React.JSX.Element | null {
  const assistant = useAssistant();
  if (assistant.isAvailable !== true) return null;

  function handleClick(): void {
    if (assistant.status === "closed") assistant.open();
    else assistant.talk();
  }

  return (
    <button
      type="button"
      className={joinClassNames("assistant-entry", `assistant-entry--${variant}`, variant === "tab" && "app-tab")}
      aria-label={variant === "tab" ? "Pío, hablar con el asistente de voz" : "Hablar con Pío, el asistente de voz"}
      onClick={handleClick}
    >
      <span className="assistant-entry__pio" aria-hidden="true">
        <PioMascot />
      </span>
      {variant === "tab" && (
        <span className="app-tab__label assistant-entry__label">
          Pío<span className="assistant-entry__label-long"> · Hablar</span>
        </span>
      )}
    </button>
  );
}
