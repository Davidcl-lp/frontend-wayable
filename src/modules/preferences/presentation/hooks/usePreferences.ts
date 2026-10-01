"use client";

import { useContext } from "react";
import {
  PreferencesContext,
  PreferencesContextValue,
} from "../context/PreferencesProvider";

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);

  if (context === undefined) {
    throw new Error("usePreferences must be used inside PreferencesProvider.");
  }

  return context;
}
