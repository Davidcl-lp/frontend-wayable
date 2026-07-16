"use client";

import { useContext } from "react";
import {
  AuthenticationContext,
  AuthenticationContextValue,
} from "../context/AuthenticationContext";

export function useAuthentication(): AuthenticationContextValue {
  const context = useContext(AuthenticationContext);
  if (context === undefined) {
    throw new Error(
      "useAuthentication must be used inside AuthenticationProvider.",
    );
  }

  return context;
}
