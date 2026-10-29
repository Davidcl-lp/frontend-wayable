"use client";

import { useContext } from "react";
import { AssistantContext, AssistantContextValue } from "../context/AssistantProvider";

export function useAssistant(): AssistantContextValue {
  const value = useContext(AssistantContext);
  if (value === undefined) throw new Error("useAssistant must be used inside AssistantProvider.");
  return value;
}
