"use client";

import { useContext } from "react";
import {
  NavigationSessionContext,
  NavigationSessionValue,
} from "../context/NavigationSessionProvider";

export function useNavigationSession(): NavigationSessionValue {
  const session = useContext(NavigationSessionContext);

  if (session === undefined) {
    throw new Error("useNavigationSession must be used inside NavigationSessionProvider.");
  }

  return session;
}
