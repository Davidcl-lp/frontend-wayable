import { describe, expect, it } from "vitest";
import { getSafeReturnPath } from "@/shared/utils/getSafeReturnPath";
import { joinClassNames } from "@/shared/utils/joinClassNames";
import { splitIntoSentences } from "@/modules/assistant/infrastructure/browser/NaturalSpeechSynthesizer";
import { isVoicePreference, voicePreferences } from "@/modules/assistant/domain/models/AssistantVoice";
import {
  assistantInputModeLabels,
  assistantInputModes,
  isAssistantInputMode,
} from "@/modules/assistant/domain/models/AssistantInputMode";

describe("getSafeReturnPath", (): void => {
  it.each([
    ["/perfil", "/perfil"],
    ["/planificar?destino=28.1,-15.4", "/planificar?destino=28.1,-15.4"],
  ])("accepts the local path %s", (candidate: string, expected: string): void => {
    expect(getSafeReturnPath(candidate, "/")).toBe(expected);
  });

  it.each([
    ["missing", null],
    ["absolute to another site", "https://attacker.example/phish"],
    ["protocol-relative", "//attacker.example"],
    ["with backslashes", "/\\attacker.example"],
    ["relative", "perfil"],
    ["a script URL", "javascript:alert(1)"],
  ])("falls back when the path is %s", (_case: string, candidate: string | null): void => {
    expect(getSafeReturnPath(candidate, "/explorar")).toBe("/explorar");
  });
});

describe("joinClassNames", (): void => {
  it("joins only the truthy class names", (): void => {
    expect(joinClassNames("button", false, null, undefined, "", "button--primary")).toBe("button button--primary");
    expect(joinClassNames()).toBe("");
  });
});

describe("splitIntoSentences", (): void => {
  it("splits on sentence punctuation and collapses whitespace", (): void => {
    expect(splitIntoSentences("  Hola.   ¿Qué tal?\nBien!  Vamos…  ya ")).toEqual(["Hola.", "¿Qué tal?", "Bien!", "Vamos…", "ya"]);
  });

  it("returns nothing for empty text", (): void => {
    expect(splitIntoSentences("   ")).toEqual([]);
  });

  it("cuts sentences longer than 500 characters at word boundaries", (): void => {
    const longSentence = Array.from({ length: 150 }, (): string => "palabra").join(" ");
    const parts = splitIntoSentences(longSentence);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((part: string): boolean => part.length <= 500)).toBe(true);
    expect(parts.join(" ")).toBe(longSentence);
  });
});

describe("voice preferences", (): void => {
  it("accepts the natural voices and the device voice", (): void => {
    expect(voicePreferences).toContain("device");
    expect(isVoicePreference("marin")).toBe(true);
    expect(isVoicePreference("device")).toBe(true);
  });

  it("rejects anything else read from storage", (): void => {
    expect(isVoicePreference("alloy")).toBe(false);
    expect(isVoicePreference(null)).toBe(false);
    expect(isVoicePreference(1)).toBe(false);
  });
});

describe("assistant input modes", (): void => {
  it("offers live, dictation and writing with their labels", (): void => {
    expect([...assistantInputModes]).toEqual(["live", "dictation", "text"]);
    expect(assistantInputModeLabels.dictation).toBe("Dictado");
  });

  it("accepts only the known modes read from storage", (): void => {
    expect(isAssistantInputMode("text")).toBe(true);
    expect(isAssistantInputMode("push_to_talk")).toBe(false);
    expect(isAssistantInputMode(undefined)).toBe(false);
  });
});
