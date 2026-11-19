"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigationSession } from "@/modules/navigation/presentation/hooks/useNavigationSession";
import { usePreferences } from "@/modules/preferences/presentation/hooks/usePreferences";
import { AssistantAvailability } from "../../application/repositories/AssistantRepository";
import {
  RealtimeToolOutput,
  RealtimeTranscriptLine,
  RealtimeVoiceConnection,
  RealtimeVoiceEvent,
} from "../../application/repositories/RealtimeVoice";
import { createAssistantDependencies } from "../../composition/createAssistantDependencies";
import { ConversationMessage } from "../../domain/models/AssistantConversation";
import { AssistantInputMode } from "../../domain/models/AssistantInputMode";
import { AssistantVoice } from "../../domain/models/AssistantVoice";
import { useAssistantToolExecutor } from "../hooks/useAssistantToolExecutor";
import { useSpokenNavigation } from "../hooks/useSpokenNavigation";

export type AssistantStatus =
  | "closed"
  | "consent"
  | "connecting"
  | "idle"
  | "listening"
  | "transcribing"
  | "thinking"
  | "speaking";

export type AssistantMode = "live" | "turns";

export interface TranscriptEntry {
  readonly id: number;
  readonly role: "user" | "assistant";
  readonly text: string;
}

export interface AudioLevels {
  readonly input: number;
  readonly output: number;
}

export interface AssistantContextValue {
  readonly isAvailable: boolean | null;
  readonly mode: AssistantMode;
  readonly status: AssistantStatus;
  readonly isUserSpeaking: boolean;
  readonly transcript: readonly TranscriptEntry[];
  readonly lastHeard: string;
  readonly lastReply: string;
  readonly errorMessage: string | null;
  readonly canRecord: boolean;
  readonly inputMode: AssistantInputMode;
  setInputMode(inputMode: AssistantInputMode): void;
  open(): void;
  close(): void;
  acceptConsent(): void;
  talk(): void;
  stopListening(): void;
  sendText(text: string): void;
  previewVoice(): void;
  getAudioLevels(): AudioLevels;
}

export const AssistantContext = createContext<AssistantContextValue | undefined>(undefined);

const welcomeMessage =
  "Hola, soy Pío, el asistente de inteligencia artificial de Wayable. Dime a dónde quieres ir o qué necesitas.";
const consentSummary =
  "Soy una inteligencia artificial. Para entenderte, lo que digas se envía a OpenAI. No digas datos personales. Si aceptas, pulsa Aceptar y empezar.";
const notHeardMessage = "No te he oído. Toca la pantalla cuando quieras hablar.";
const greetingNote = `La aplicación ya ha saludado a la persona diciendo: "${welcomeMessage}". No repitas este saludo ni te vuelvas a presentar en esta conversación salvo que te lo pidan.`;
const disconnectedMessage = "Se ha cortado la conexión. Toca para seguir hablando.";
const liveIdleMilliseconds = 4 * 60 * 1_000;
const maximumTranscriptEntries = 8;
const silentLevels: AudioLevels = { input: 0, output: 0 };

function speakWithin(synthesizer: { speak(text: string): Promise<void> }, text: string): Promise<void> {
  const longestMilliseconds = 12_000 + text.length * 90;
  return Promise.race([
    synthesizer.speak(text),
    new Promise<void>((resolve: () => void): void => {
      window.setTimeout(resolve, longestMilliseconds);
    }),
  ]);
}

export interface AssistantProviderProps {
  readonly children: ReactNode;
}

export function AssistantProvider({ children }: AssistantProviderProps): React.JSX.Element {
  const dependencies = useMemo(() => createAssistantDependencies(), []);
  const { preferences, isLoaded, setVoiceAssistantConsent, setAssistantInputMode } = usePreferences();
  const tools = useAssistantToolExecutor();
  const { controller: navigation } = useNavigationSession();
  const { enableCompass, navigationMode } = navigation;
  const [availability, setAvailability] = useState<AssistantAvailability | null>(null);
  const [mode, setMode] = useState<AssistantMode>("turns");
  const [status, setStatus] = useState<AssistantStatus>("closed");
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [transcript, setTranscript] = useState<readonly TranscriptEntry[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasVoiceSession, setHasVoiceSession] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [autoStartHandled, setAutoStartHandled] = useState(false);
  const history = useRef<readonly ConversationMessage[]>([]);
  const operation = useRef<AbortController | null>(null);
  const statusRef = useRef<AssistantStatus>("closed");
  const inputModeRef = useRef<AssistantInputMode>(preferences.assistantInputMode);
  const savedInputModeRef = useRef<AssistantInputMode>(preferences.assistantInputMode);
  useLayoutEffect((): void => {
    savedInputModeRef.current = preferences.assistantInputMode;
  }, [preferences.assistantInputMode]);
  const applyChosenInputModeRef = useRef<() => boolean>((): boolean => false);
  const connection = useRef<RealtimeVoiceConnection | null>(null);
  const isClosingIntentionally = useRef(false);
  const closeAfterReply = useRef(false);
  const toolsRunning = useRef(false);
  const assistantEntryId = useRef<number | null>(null);
  const nextEntryId = useRef(1);
  const pendingUserEntries = useRef(new Map<string, number>());
  const idleTimer = useRef<number | null>(null);
  const navigationModeRef = useRef(navigationMode);
  useLayoutEffect((): void => {
    statusRef.current = status;
    navigationModeRef.current = navigationMode;
  }, [navigationMode, status]);

  const isAvailable = availability === null ? null : availability.available;
  const { speechSynthesizer, voiceRecorder, realtimeVoiceClient } = dependencies;
  const canRecord = voiceRecorder.isSupported || realtimeVoiceClient.isSupported;
  const canGoLive = availability?.realtime === true && realtimeVoiceClient.isSupported;

  const naturalVoice =
    isAvailable === true && preferences.voiceAssistantConsent && preferences.assistantVoice !== "device"
      ? preferences.assistantVoice
      : null;
  useEffect((): void => {
    speechSynthesizer.setVoice(naturalVoice);
  }, [naturalVoice, speechSynthesizer]);

  useEffect((): void => {
    void dependencies.checkAssistantAvailabilityService.execute().then(setAvailability);
  }, [dependencies]);

  if (isLoaded && !autoStartHandled && isAvailable === true) {
    setAutoStartHandled(true);
    if (preferences.voiceAssistantAutoStart && preferences.voiceAssistantConsent) setStatus("idle");
  }

  const addEntry = useCallback((role: TranscriptEntry["role"], text: string): number => {
    const id = nextEntryId.current;
    nextEntryId.current += 1;
    setTranscript((entries) => [...entries, { id, role, text }].slice(-maximumTranscriptEntries));
    return id;
  }, []);

  const updateEntry = useCallback((id: number, text: string): void => {
    setTranscript((entries) => entries.map((entry) => (entry.id === id ? { ...entry, text } : entry)));
  }, []);

  const removeEntry = useCallback((id: number): void => {
    setTranscript((entries) => entries.filter((entry) => entry.id !== id));
  }, []);

  const speak = useCallback(
    async (text: string): Promise<void> => {
      if (text.trim() === "") return;
      addEntry("assistant", text);
      setStatus("speaking");
      await speechSynthesizer.speak(text);
    },
    [addEntry, speechSynthesizer],
  );

  const beginOperation = (): AbortSignal => {
    operation.current?.abort();
    operation.current = new AbortController();
    return operation.current.signal;
  };

  const clearIdleTimer = (): void => {
    if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  const disconnectLive = useCallback((): void => {
    clearIdleTimer();
    isClosingIntentionally.current = true;
    connection.current?.close();
    connection.current = null;
    setIsConnected(false);
    isClosingIntentionally.current = false;
    closeAfterReply.current = false;
    toolsRunning.current = false;
    setIsUserSpeaking(false);
  }, []);

  const close = useCallback((): void => {
    operation.current?.abort();
    operation.current = null;
    disconnectLive();
    speechSynthesizer.cancel();
    voiceRecorder.release();
    setStatus("closed");
  }, [disconnectLive, speechSynthesizer, voiceRecorder]);

  const resetIdleTimer = useCallback((): void => {
    clearIdleTimer();
    const check = (): void => {
      if (navigationModeRef.current === "active") {
        idleTimer.current = window.setTimeout(check, liveIdleMilliseconds);
        return;
      }
      disconnectLive();
      setStatus("idle");
    };
    idleTimer.current = window.setTimeout(check, liveIdleMilliseconds);
  }, [disconnectLive]);


  const runToolCalls = useCallback(
    async (calls: readonly { callId: string; name: string; arguments: string }[]): Promise<void> => {
      toolsRunning.current = true;
      if (statusRef.current !== "speaking") setStatus("thinking");
      const outputs: RealtimeToolOutput[] = [];
      for (const call of calls) {
        try {
          const result = await tools.execute(call.name, call.arguments);
          if (result.endsConversation === true) closeAfterReply.current = true;
          outputs.push({ callId: call.callId, output: result.content });
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : "Ha fallado la acción.";
          outputs.push({ callId: call.callId, output: JSON.stringify({ error: message }) });
        }
      }
      toolsRunning.current = false;
      connection.current?.sendToolOutputs(outputs);
      if (closeAfterReply.current) {
        window.setTimeout((): void => {
          if (closeAfterReply.current) close();
        }, 8_000);
      }
    },
    [close, tools],
  );

  const handleLiveEvent = useCallback(
    (event: RealtimeVoiceEvent): void => {
      switch (event.type) {
        case "ready":
          return;
        case "user-speech-started":
          resetIdleTimer();
          setErrorMessage(null);
          setIsUserSpeaking(true);
          setStatus("listening");
          return;
        case "user-speech-stopped":
          setIsUserSpeaking(false);
          setStatus("thinking");
          if (event.itemId !== null) pendingUserEntries.current.set(event.itemId, addEntry("user", "…"));
          return;
        case "user-transcript": {
          const placeholder = event.itemId === null ? undefined : pendingUserEntries.current.get(event.itemId);
          if (event.itemId !== null) pendingUserEntries.current.delete(event.itemId);
          if (placeholder === undefined) {
            if (event.text !== "") addEntry("user", event.text);
          } else if (event.text === "") {
            removeEntry(placeholder);
          } else {
            updateEntry(placeholder, event.text);
          }
          return;
        }
        case "reply-text":
          if (assistantEntryId.current === null) assistantEntryId.current = addEntry("assistant", event.text);
          else updateEntry(assistantEntryId.current, event.text);
          return;
        case "speaking-started":
          setStatus("speaking");
          return;
        case "speaking-stopped":
          if (closeAfterReply.current && !toolsRunning.current) {
            close();
            return;
          }
          if (!toolsRunning.current && applyChosenInputModeRef.current()) return;
          if (statusRef.current === "speaking") setStatus(toolsRunning.current ? "thinking" : "listening");
          return;
        case "response-done":
          assistantEntryId.current = null;
          if (event.cancelled) return;
          if (event.toolCalls.length > 0) {
            void runToolCalls(event.toolCalls);
            return;
          }
          if (statusRef.current === "thinking") setStatus("listening");
          return;
        case "error":
          console.warn("Realtime assistant:", event.message);
          return;
        case "closed":
          if (isClosingIntentionally.current || connection.current === null) return;
          connection.current = null;
          setIsConnected(false);
          clearIdleTimer();
          setIsUserSpeaking(false);
          if (statusRef.current !== "closed") {
            setErrorMessage(disconnectedMessage);
            setStatus("idle");
          }
          return;
      }
    },
    [addEntry, close, removeEntry, resetIdleTimer, runToolCalls, updateEntry],
  );
  const handleLiveEventRef = useRef(handleLiveEvent);
  useLayoutEffect((): void => {
    handleLiveEventRef.current = handleLiveEvent;
  }, [handleLiveEvent]);

  const respondRef = useRef<(text: string, isSpoken: boolean) => Promise<void>>(async (): Promise<void> => undefined);
  const listenRef = useRef<() => Promise<void>>(async (): Promise<void> => undefined);

  const startLive = useCallback(
    async (options: { readonly greet: boolean; readonly initialText?: string }): Promise<boolean> => {
      if (!canGoLive) return false;
      const signal = beginOperation();
      setErrorMessage(null);
      setStatus("connecting");
      try {
        const voice: AssistantVoice = preferences.assistantVoice === "device" ? "marin" : preferences.assistantVoice;
        const credentials = await dependencies.createRealtimeSessionService.execute(
          { voice, context: tools.getContext() },
          signal,
        );
        if (signal.aborted) return true;
        const replay: RealtimeTranscriptLine[] = transcript
          .filter((entry) => entry.text !== welcomeMessage)
          .map((entry) => ({ role: entry.role, text: entry.text }));
        const opened = await realtimeVoiceClient.connect(credentials, replay, (event) =>
          handleLiveEventRef.current(event),
        );
        if (signal.aborted || statusRef.current === "closed") {
          isClosingIntentionally.current = true;
          opened.close();
          isClosingIntentionally.current = false;
          return true;
        }
        connection.current = opened;
        setIsConnected(true);
        setMode("live");
        setStatus("listening");
        resetIdleTimer();
        if (options.initialText !== undefined) {
          addEntry("user", options.initialText);
          opened.sendText(options.initialText);
          setStatus("thinking");
        } else if (options.greet) {
          opened.addSystemNote(greetingNote);
          dependencies.greetingStore.markGreeted();
          addEntry("assistant", welcomeMessage);
          setStatus("speaking");
          opened.setMicrophoneMuted(true);
          void speakWithin(speechSynthesizer, welcomeMessage).finally((): void => {
            opened.setMicrophoneMuted(false);
            if (statusRef.current === "speaking") setStatus("listening");
          });
        }
        return true;
      } catch (error: unknown) {
        if (signal.aborted) return true;
        console.warn("Live assistant unavailable, using turns:", error);
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          const message = "No tengo permiso para usar el micrófono. Actívalo en los ajustes del navegador o escríbeme.";
          setErrorMessage(message);
          setStatus("idle");
          return true;
        }
        setMode("turns");
        return false;
      }
    },
    [
      addEntry,
      canGoLive,
      dependencies.createRealtimeSessionService,
      dependencies.greetingStore,
      preferences.assistantVoice,
      realtimeVoiceClient,
      resetIdleTimer,
      speechSynthesizer,
      tools,
      transcript,
    ],
  );


  const listen = useCallback(async (): Promise<void> => {
    if (!voiceRecorder.isSupported) {
      setStatus("idle");
      return;
    }
    const signal = beginOperation();
    setErrorMessage(null);
    setStatus("listening");
    try {
      const recording = await voiceRecorder.recordUtterance(signal);
      if (signal.aborted) return;
      if (recording === null) {
        await speak(notHeardMessage);
        if (!signal.aborted) setStatus("idle");
        return;
      }
      setStatus("transcribing");
      const text = await dependencies.transcribeSpeechService.execute(recording, signal);
      if (signal.aborted) return;
      if (text === "") {
        await speak(notHeardMessage);
        if (!signal.aborted) setStatus("idle");
        return;
      }
      await respondRef.current(text, true);
    } catch (error: unknown) {
      if (signal.aborted) return;
      const message =
        error instanceof DOMException && error.name === "NotAllowedError"
          ? "No tengo permiso para usar el micrófono. Actívalo en los ajustes del navegador o escríbeme."
          : error instanceof Error
            ? error.message
            : "Ha fallado la grabación.";
      setErrorMessage(message);
      await speak(message);
      setStatus("idle");
    }
  }, [dependencies.transcribeSpeechService, speak, voiceRecorder]);
  useLayoutEffect((): void => {
    listenRef.current = listen;
  }, [listen]);

  const respond = useCallback(
    async (text: string, isSpoken: boolean): Promise<void> => {
      const signal = beginOperation();
      addEntry("user", text);
      setErrorMessage(null);
      setStatus("thinking");
      const reply = async (message: string): Promise<void> => {
        if (isSpoken) await speak(message);
        else if (message.trim() !== "") addEntry("assistant", message);
      };
      try {
        const result = await dependencies.runAssistantTurnService.execute(history.current, text, tools, signal);
        if (signal.aborted) return;
        history.current = result.messages;
        await reply(result.spokenReply);
        if (signal.aborted || statusRef.current === "closed") return;
        if (result.endsConversation) {
          close();
          return;
        }
        if (applyChosenInputModeRef.current()) return;
        if (result.pausesListening || !isSpoken || inputModeRef.current !== "live") {
          setStatus("idle");
          return;
        }
        await listenRef.current();
      } catch (error: unknown) {
        if (signal.aborted) return;
        const message = error instanceof Error ? error.message : "Ha fallado el asistente.";
        setErrorMessage(message);
        if (isSpoken) await speak(message);
        setStatus("idle");
      }
    },
    [addEntry, close, dependencies.runAssistantTurnService, speak, tools],
  );
  useLayoutEffect((): void => {
    respondRef.current = respond;
  }, [respond]);


  const begin = useCallback(
    async (greet: boolean): Promise<void> => {
      inputModeRef.current = savedInputModeRef.current;
      if (inputModeRef.current === "text") {
        if (greet) {
          dependencies.greetingStore.markGreeted();
          addEntry("assistant", welcomeMessage);
        }
        setStatus("idle");
        return;
      }
      if (inputModeRef.current === "live" && (await startLive({ greet }))) return;
      if (greet) {
        dependencies.greetingStore.markGreeted();
        await speak(welcomeMessage);
        if (statusRef.current !== "speaking") return;
      }
      await listenRef.current();
    },
    [addEntry, dependencies.greetingStore, speak, startLive],
  );

  const unlockAudio = useCallback((): void => {
    speechSynthesizer.unlock();
    realtimeVoiceClient.unlock();
  }, [realtimeVoiceClient, speechSynthesizer]);

  const open = useCallback((): void => {
    unlockAudio();
    setHasVoiceSession(true);
    if (!preferences.voiceAssistantConsent) {
      setStatus("consent");
      void speechSynthesizer.speak(consentSummary);
      return;
    }
    void enableCompass();
    speechSynthesizer.preload([welcomeMessage]);
    void begin(transcript.length === 0 && !dependencies.greetingStore.hasGreeted());
  }, [
    begin,
    dependencies.greetingStore,
    enableCompass,
    preferences.voiceAssistantConsent,
    speechSynthesizer,
    transcript.length,
    unlockAudio,
  ]);

  const acceptConsent = useCallback((): void => {
    speechSynthesizer.cancel();
    unlockAudio();
    setVoiceAssistantConsent(true);
    void enableCompass();
    void begin(true);
  }, [begin, enableCompass, setVoiceAssistantConsent, speechSynthesizer, unlockAudio]);

  const talk = useCallback((): void => {
    unlockAudio();
    setHasVoiceSession(true);
    void enableCompass();
    if (connection.current !== null) {
      connection.current.interrupt();
      speechSynthesizer.cancel();
      setStatus("listening");
      resetIdleTimer();
      return;
    }
    speechSynthesizer.cancel();
    if (inputModeRef.current === "live") void begin(false);
    else void listenRef.current();
  }, [begin, enableCompass, resetIdleTimer, speechSynthesizer, unlockAudio]);

  const applyInputMode = useCallback(
    (inputMode: AssistantInputMode): void => {
      inputModeRef.current = inputMode;
      operation.current?.abort();
      operation.current = null;
      disconnectLive();
      speechSynthesizer.cancel();
      voiceRecorder.release();
      setErrorMessage(null);
      if (inputMode === "live") {
        void begin(false);
        return;
      }
      setMode("turns");
      setStatus("idle");
    },
    [begin, disconnectLive, speechSynthesizer, voiceRecorder],
  );

  const setInputMode = useCallback(
    (inputMode: AssistantInputMode): void => {
      if (inputMode === inputModeRef.current) return;
      unlockAudio();
      setAssistantInputMode(inputMode);
      applyInputMode(inputMode);
    },
    [applyInputMode, setAssistantInputMode, unlockAudio],
  );

  useLayoutEffect((): void => {
    applyChosenInputModeRef.current = (): boolean => {
      if (savedInputModeRef.current === inputModeRef.current) return false;
      applyInputMode(savedInputModeRef.current);
      return true;
    };
  }, [applyInputMode]);

  const stopListening = useCallback((): void => {
    operation.current?.abort();
    disconnectLive();
    speechSynthesizer.cancel();
    setStatus("idle");
  }, [disconnectLive, speechSynthesizer]);

  const sendText = useCallback(
    (text: string): void => {
      const trimmed = text.trim();
      if (trimmed === "") return;
      unlockAudio();
      setHasVoiceSession(true);
      setErrorMessage(null);
      if (connection.current !== null) {
        speechSynthesizer.cancel();
        addEntry("user", trimmed);
        connection.current.sendText(trimmed);
        setStatus("thinking");
        resetIdleTimer();
        return;
      }
      if (inputModeRef.current !== "live") {
        void respond(trimmed, false);
        return;
      }
      void startLive({ greet: false, initialText: trimmed }).then((isLive: boolean): void => {
        if (!isLive) void respond(trimmed, false);
      });
    },
    [addEntry, resetIdleTimer, respond, speechSynthesizer, startLive, unlockAudio],
  );

  const previewVoice = useCallback((): void => {
    speechSynthesizer.unlock();
    void speechSynthesizer.speak("Hola, soy Pío. Así sonarán mis respuestas y las indicaciones de la ruta.");
  }, [speechSynthesizer]);

  const getAudioLevels = useCallback((): AudioLevels => {
    const live = connection.current;
    return live === null ? silentLevels : { input: live.inputLevel(), output: live.outputLevel() };
  }, []);

  useSpokenNavigation({
    enabled: (hasVoiceSession && preferences.voiceAssistantConsent) || preferences.spokenGuidance,
    isBusy:
      mode === "live" && isConnected
        ? isUserSpeaking || status === "thinking" || status === "speaking"
        : status === "listening" || status === "transcribing",
    speak: (text: string): void => {
      const live = connection.current;
      live?.setMicrophoneMuted(true);
      void speakWithin(speechSynthesizer, text).finally((): void => live?.setMicrophoneMuted(false));
    },
    preload: (texts: readonly string[]): void => speechSynthesizer.preload(texts),
  });

  useEffect((): (() => void) => (): void => {
    operation.current?.abort();
    disconnectLive();
    voiceRecorder.release();
  }, [disconnectLive, voiceRecorder]);

  const lastHeard = [...transcript].reverse().find((entry) => entry.role === "user")?.text ?? "";
  const lastReply = [...transcript].reverse().find((entry) => entry.role === "assistant")?.text ?? "";

  const value = useMemo<AssistantContextValue>(
    (): AssistantContextValue => ({
      isAvailable,
      mode,
      status,
      isUserSpeaking,
      transcript,
      lastHeard,
      lastReply,
      errorMessage,
      canRecord,
      inputMode: preferences.assistantInputMode,
      setInputMode,
      open,
      close,
      acceptConsent,
      talk,
      stopListening,
      sendText,
      previewVoice,
      getAudioLevels,
    }),
    [
      acceptConsent,
      canRecord,
      close,
      errorMessage,
      getAudioLevels,
      isAvailable,
      isUserSpeaking,
      lastHeard,
      lastReply,
      mode,
      open,
      preferences.assistantInputMode,
      previewVoice,
      sendText,
      setInputMode,
      status,
      stopListening,
      talk,
      transcript,
    ],
  );

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}
