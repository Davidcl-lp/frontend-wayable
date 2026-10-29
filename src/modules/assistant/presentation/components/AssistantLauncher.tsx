"use client";

import { PioMascot } from "@/shared/components/PioMascot";
import { useAssistant } from "../hooks/useAssistant";

export function AssistantLauncher(): React.JSX.Element | null {
  const assistant = useAssistant();
  if (assistant.isAvailable !== true || assistant.status !== "closed") return null;

  return (
    <button type="button" className="assistant-launcher" onClick={assistant.open}>
      <span className="assistant-launcher__pio" aria-hidden="true">
        <PioMascot />
      </span>
      <span className="assistant-launcher__text">Hablar con el asistente</span>
    </button>
  );
}
