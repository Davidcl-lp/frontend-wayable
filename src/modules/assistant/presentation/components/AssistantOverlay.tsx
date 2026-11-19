"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { FiMap, FiMaximize2, FiSend, FiX } from "react-icons/fi";
import { useNavigationSession } from "@/modules/navigation/presentation/hooks/useNavigationSession";
import { Button } from "@/shared/components/Button";
import { joinClassNames } from "@/shared/utils/joinClassNames";
import {
  AssistantInputMode,
  assistantInputModeLabels,
  assistantInputModes,
} from "../../domain/models/AssistantInputMode";
import { AssistantContextValue, AssistantStatus } from "../context/AssistantProvider";
import { useAssistant } from "../hooks/useAssistant";
import { AssistantOrb } from "./AssistantOrb";
import "../assistant.css";

type ActiveStatus = Exclude<AssistantStatus, "closed" | "consent">;
type Layout = "full" | "compact";

interface StatusPresentation {
  readonly title: string;
  readonly hint: string;
}

function describeStatus(assistant: AssistantContextValue, status: ActiveStatus): StatusPresentation {
  const isLive = assistant.mode === "live";
  switch (status) {
    case "connecting":
      return { title: "Conectando…", hint: "Un segundo y te escucho." };
    case "idle":
      if (assistant.inputMode === "text") {
        return { title: "Escríbeme", hint: "Escribe abajo. Si prefieres hablar, toca el círculo y dicta una pregunta." };
      }
      if (assistant.inputMode === "dictation") {
        return { title: "Toca para hablar", hint: "Toca el círculo, di lo que necesitas y te respondo." };
      }
      return { title: "Toca para hablar", hint: "El micrófono está parado. Toca el círculo y di lo que necesitas." };
    case "listening":
      if (!isLive) return { title: "Te escucho… toca para parar", hint: "Habla con normalidad. Sabré cuándo has terminado." };
      return assistant.isUserSpeaking
        ? { title: "Te escucho…", hint: "Sigue hablando. Te contesto cuando termines." }
        : { title: "Dime", hint: "Habla cuando quieras, también mientras navegas. Toca para pausar el micrófono." };
    case "transcribing":
      return { title: "Un momento…", hint: "Estoy entendiendo lo que has dicho." };
    case "thinking":
      return { title: "Pensando…", hint: "Estoy buscando lo que me has pedido." };
    case "speaking":
      return {
        title: "Hablando",
        hint: isLive ? "Interrúmpeme hablando o tocando cuando quieras." : "Toca para interrumpirme y hablar tú.",
      };
  }
}

const navigationSuggestions = ["¿Voy bien?", "¿Cuánto me falta?", "Repite la indicación", "¿Hay un aseo adaptado cerca?"];
const planningSuggestions = [
  "¿Qué puedes hacer?",
  "Quiero ir a la playa de Las Canteras",
  "¿Qué hay cerca de mí?",
  "Busca una farmacia cercana",
];

export function AssistantOverlay(): React.JSX.Element | null {
  const assistant = useAssistant();
  const pathname = usePathname();
  const { controller } = useNavigationSession();
  const [typedText, setTypedText] = useState("");
  const [layoutChoice, setLayoutChoice] = useState<{ readonly context: string; readonly layout: Layout } | null>(null);
  const mainActionRef = useRef<HTMLButtonElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const { status, transcript } = assistant;
  const isOpen = status !== "closed";
  const isConsent = status === "consent";
  const isNavigating = controller.navigationMode === "active";
  const isOnMap = isNavigating || pathname.startsWith("/navegacion");
  const layoutContext = `${isOnMap ? "map" : "page"}`;
  const layout: Layout =
    layoutChoice?.context === layoutContext ? layoutChoice.layout : isOnMap ? "compact" : "full";

  const isWriting = assistant.inputMode === "text";
  useEffect((): void => {
    if (!isOpen || isConsent) return;
    if (isWriting && layout === "full") textInputRef.current?.focus({ preventScroll: true });
    else mainActionRef.current?.focus({ preventScroll: true });
  }, [isConsent, isOpen, isWriting, layout]);

  useEffect((): void => {
    transcriptEndRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [transcript]);

  if (!isOpen) return null;

  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (event.key === "Escape") assistant.close();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    assistant.sendText(typedText);
    setTypedText("");
  }

  if (status === "consent") {
    return (
      <div
        className="assistant-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assistant-consent-title"
        onKeyDown={handleKeyDown}
      >
        <div className="assistant-overlay__panel assistant-consent">
          <h2 id="assistant-consent-title">Antes de empezar</h2>
          <p>
            El asistente es una <strong>inteligencia artificial</strong>: te deja usar Wayable hablando, sin tocar
            botones. Para entenderte, tu voz y lo que te responde se envían a <strong>OpenAI</strong>, una empresa de
            Estados Unidos.
          </p>
          <p>No digas tu nombre, tu contraseña ni otros datos personales. No se guardan grabaciones en Wayable.</p>
          <p>
            Puedes desactivarlo cuando quieras en Perfil. Más información en la{" "}
            <Link href="/privacidad" className="text-link">
              política de privacidad
            </Link>
            .
          </p>
          <div className="assistant-consent__actions">
            <Button autoFocus size="large" fullWidth onClick={assistant.acceptConsent}>
              Aceptar y empezar
            </Button>
            <Button size="large" fullWidth variant="secondary" onClick={assistant.close}>
              Ahora no
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const presentation = describeStatus(assistant, status);
  const suggestions = isNavigating ? navigationSuggestions : planningSuggestions;
  const isLive = assistant.mode === "live";

  function handleMainAction(): void {
    if (status === "listening") assistant.stopListening();
    else assistant.talk();
  }

  const suggestionList = (
    <ul className="assistant-suggestions" aria-label="Sugerencias">
      {suggestions.map(
        (suggestion: string): React.JSX.Element => (
          <li key={suggestion}>
            <button type="button" className="assistant-chip" onClick={(): void => assistant.sendText(suggestion)}>
              {suggestion}
            </button>
          </li>
        ),
      )}
    </ul>
  );

  if (layout === "compact") {
    const lastLine = transcript[transcript.length - 1];
    return (
      <section className="assistant-dock" aria-labelledby="assistant-dock-title" onKeyDown={handleKeyDown}>
        <h2 id="assistant-dock-title" className="sr-only">
          Asistente de voz
        </h2>
        <div className="assistant-dock__row">
          <AssistantOrb
            ref={mainActionRef}
            size="small"
            status={status}
            isUserSpeaking={assistant.isUserSpeaking}
            label={presentation.title}
            describedBy="assistant-dock-hint"
            getAudioLevels={assistant.getAudioLevels}
            onPress={handleMainAction}
          />
          <div className="assistant-dock__text">
            <p className="assistant-dock__status">
              {presentation.title}
              {isLive && <span className="assistant-live-badge">En directo</span>}
            </p>
            <p id="assistant-dock-hint" className="assistant-dock__line">
              {assistant.errorMessage ??
                (lastLine === undefined
                  ? presentation.hint
                  : `${lastLine.role === "user" ? "Tú: " : ""}${lastLine.text}`)}
            </p>
          </div>
          <div className="assistant-dock__actions">
            <button
              type="button"
              className="assistant-icon-button"
              aria-label="Ampliar el asistente"
              onClick={(): void => setLayoutChoice({ context: layoutContext, layout: "full" })}
            >
              <FiMaximize2 aria-hidden="true" />
            </button>
            <button
              type="button"
              className="assistant-icon-button"
              aria-label="Cerrar el asistente"
              onClick={assistant.close}
            >
              <FiX aria-hidden="true" />
            </button>
          </div>
        </div>
        {suggestionList}
      </section>
    );
  }

  return (
    <div
      className="assistant-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-title"
      onKeyDown={handleKeyDown}
    >
      <div className="assistant-overlay__glow" aria-hidden="true" />
      <div className="assistant-overlay__panel">
        <div className="assistant-overlay__header">
          <h2 id="assistant-title">
            Asistente de voz
            {isLive && <span className="assistant-live-badge">En directo</span>}
          </h2>
          <div className="assistant-overlay__header-actions">
            {isOnMap && (
              <button
                type="button"
                className="assistant-icon-button"
                aria-label="Ver el mapa con el asistente abierto"
                onClick={(): void => setLayoutChoice({ context: layoutContext, layout: "compact" })}
              >
                <FiMap aria-hidden="true" />
              </button>
            )}
            <button type="button" className="assistant-icon-button" aria-label="Cerrar el asistente" onClick={assistant.close}>
              <FiX aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="assistant-modes" role="group" aria-label="Cómo quieres hablar con Pío">
          {assistantInputModes.map(
            (inputMode: AssistantInputMode): React.JSX.Element => (
              <button
                key={inputMode}
                type="button"
                className="assistant-mode"
                aria-pressed={assistant.inputMode === inputMode}
                onClick={(): void => assistant.setInputMode(inputMode)}
              >
                {assistantInputModeLabels[inputMode]}
              </button>
            ),
          )}
        </div>

        <div className="assistant-stage">
          <AssistantOrb
            ref={mainActionRef}
            size="large"
            status={status}
            isUserSpeaking={assistant.isUserSpeaking}
            label={presentation.title}
            describedBy="assistant-hint"
            getAudioLevels={assistant.getAudioLevels}
            onPress={handleMainAction}
          />
          <p id="assistant-hint" className="assistant-overlay__hint">
            {assistant.canRecord ? presentation.hint : "Este navegador no permite usar el micrófono. Escríbeme abajo."}
          </p>
        </div>

        <div className="assistant-transcript">
          {transcript.map(
            (entry): React.JSX.Element => (
              <p
                key={entry.id}
                className={joinClassNames("assistant-bubble", `assistant-bubble--${entry.role}`)}
              >
                <span className="sr-only">{entry.role === "user" ? "Has dicho: " : "Wayable: "}</span>
                {entry.text}
              </p>
            ),
          )}
          {assistant.errorMessage !== null && (
            <p className="assistant-bubble assistant-bubble--error" role="alert">
              {assistant.errorMessage}
            </p>
          )}
          <div ref={transcriptEndRef} />
        </div>

        {suggestionList}

        <form className="assistant-text-form" onSubmit={handleSubmit}>
          <label htmlFor="assistant-text" className="sr-only">
            Escríbeme
          </label>
          <input
            ref={textInputRef}
            id="assistant-text"
            className="assistant-text-form__input"
            value={typedText}
            placeholder={isWriting ? "Escribe tu mensaje…" : "O escríbeme aquí…"}
            autoComplete="off"
            enterKeyHint="send"
            onChange={(event): void => setTypedText(event.currentTarget.value)}
          />
          <button type="submit" className="assistant-text-form__send" aria-label="Enviar">
            <FiSend aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
