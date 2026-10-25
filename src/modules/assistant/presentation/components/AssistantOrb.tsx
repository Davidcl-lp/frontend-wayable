"use client";

import { forwardRef, useEffect, useRef } from "react";
import { PioMascot, PioMood } from "@/shared/components/PioMascot";
import { joinClassNames } from "@/shared/utils/joinClassNames";
import { AssistantStatus, AudioLevels } from "../context/AssistantProvider";

export interface AssistantOrbProps {
  readonly status: AssistantStatus;
  readonly isUserSpeaking: boolean;
  readonly size: "large" | "small";
  readonly label: string;
  readonly describedBy?: string;
  getAudioLevels(): AudioLevels;
  onPress(): void;
}

export const AssistantOrb = forwardRef<HTMLButtonElement, AssistantOrbProps>(function AssistantOrb(
  { status, isUserSpeaking, size, label, describedBy, getAudioLevels, onPress }: AssistantOrbProps,
  ref,
): React.JSX.Element {
  const visualRef = useRef<HTMLSpanElement>(null);

  useEffect((): (() => void) => {
    let frame = 0;
    let smoothed = 0;
    const update = (): void => {
      const levels = getAudioLevels();
      const target = status === "speaking" ? levels.output : levels.input;
      smoothed = target > smoothed ? smoothed * 0.5 + target * 0.5 : smoothed * 0.88 + target * 0.12;
      visualRef.current?.style.setProperty("--assistant-level", smoothed.toFixed(3));
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return (): void => cancelAnimationFrame(frame);
  }, [getAudioLevels, status]);

  return (
    <button
      ref={ref}
      type="button"
      className={joinClassNames(
        "assistant-orb",
        `assistant-orb--${size}`,
        `assistant-orb--${status}`,
        isUserSpeaking && "assistant-orb--hearing",
      )}
      onClick={onPress}
      aria-describedby={describedBy}
    >
      <span ref={visualRef} className="assistant-orb__visual" aria-hidden="true">
        <span className="assistant-orb__ring assistant-orb__ring--outer" />
        <span className="assistant-orb__ring assistant-orb__ring--inner" />
        <span className="assistant-orb__core">
          <PioMascot mood={moodFor(status, isUserSpeaking)} />
        </span>
        {status === "speaking" && (
          <span className="assistant-orb__bars">
            <span />
            <span />
            <span />
            <span />
            <span />
          </span>
        )}
      </span>
      <span className="assistant-orb__label">{label}</span>
    </button>
  );
});

function moodFor(status: AssistantStatus, isUserSpeaking: boolean): PioMood {
  switch (status) {
    case "connecting":
    case "transcribing":
    case "thinking":
      return "thinking";
    case "speaking":
      return "speaking";
    case "idle":
      return "sleeping";
    case "listening":
      return isUserSpeaking ? "listening" : "happy";
    default:
      return "happy";
  }
}
