"use client";

import { createContext, ReactNode, useContext } from "react";

export type AssistantEntryVariant = "tab" | "header" | "inline";

type AssistantEntryRenderer = (variant: AssistantEntryVariant) => ReactNode;

const AssistantEntryContext = createContext<AssistantEntryRenderer | null>(null);

export interface AssistantEntryProviderProps {
  readonly render: AssistantEntryRenderer;
  readonly children: ReactNode;
}

export function AssistantEntryProvider({ render, children }: AssistantEntryProviderProps): React.JSX.Element {
  return <AssistantEntryContext.Provider value={render}>{children}</AssistantEntryContext.Provider>;
}

export interface AssistantEntryProps {
  readonly variant: AssistantEntryVariant;
}

export function AssistantEntry({ variant }: AssistantEntryProps): ReactNode {
  const render = useContext(AssistantEntryContext);
  return render === null ? null : render(variant);
}
