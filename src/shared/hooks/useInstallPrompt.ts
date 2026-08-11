"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ readonly outcome: "accepted" | "dismissed" }>;
}

export type InstallAvailability = "prompt" | "installed" | "manual";

export interface InstallPrompt {
  readonly availability: InstallAvailability;
  install(): Promise<void>;
}

const standaloneQuery = "(display-mode: standalone)";

function subscribeToDisplayMode(listener: () => void): () => void {
  const mediaQuery = window.matchMedia(standaloneQuery);
  mediaQuery.addEventListener("change", listener);
  return (): void => mediaQuery.removeEventListener("change", listener);
}

export function useInstallPrompt(): InstallPrompt {
  const [deferredEvent, setDeferredEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const isStandalone = useSyncExternalStore(
    subscribeToDisplayMode,
    (): boolean => window.matchMedia(standaloneQuery).matches,
    (): boolean => false,
  );

  useEffect((): (() => void) => {
    function captureEvent(event: Event): void {
      event.preventDefault();
      setDeferredEvent(event as BeforeInstallPromptEvent);
    }
    function forgetEvent(): void {
      setDeferredEvent(null);
    }

    window.addEventListener("beforeinstallprompt", captureEvent);
    window.addEventListener("appinstalled", forgetEvent);
    return (): void => {
      window.removeEventListener("beforeinstallprompt", captureEvent);
      window.removeEventListener("appinstalled", forgetEvent);
    };
  }, []);

  const install = useCallback(async (): Promise<void> => {
    if (deferredEvent === null) return;
    await deferredEvent.prompt();
    await deferredEvent.userChoice;
    setDeferredEvent(null);
  }, [deferredEvent]);

  const availability: InstallAvailability = isStandalone
    ? "installed"
    : deferredEvent === null ? "manual" : "prompt";

  return { availability, install };
}
