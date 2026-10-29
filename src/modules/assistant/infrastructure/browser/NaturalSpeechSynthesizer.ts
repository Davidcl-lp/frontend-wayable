import { SpeechSynthesizer } from "../../application/repositories/VoiceDevices";
import { AssistantVoice } from "../../domain/models/AssistantVoice";

export type SpeechAudioSource = (text: string, voice: AssistantVoice, signal?: AbortSignal) => Promise<Blob>;

const maximumCachedSentences = 120;

export class NaturalSpeechSynthesizer implements SpeechSynthesizer {
  private voice: AssistantVoice | null = null;
  private audio: HTMLAudioElement | null = null;
  private playback: AbortController | null = null;
  private readonly cache = new Map<string, Promise<Blob>>();

  public constructor(
    private readonly fetchAudio: SpeechAudioSource,
    private readonly fallback: SpeechSynthesizer,
  ) {}

  public get isSupported(): boolean {
    return typeof window !== "undefined" && (typeof Audio !== "undefined" || this.fallback.isSupported);
  }

  public setVoice(voice: AssistantVoice | null): void {
    this.voice = voice;
  }

  public unlock(): void {
    this.fallback.unlock();
    if (typeof Audio === "undefined") return;
    const audio = this.getAudio();
    audio.src = silentWavDataUri();
    void audio.play().catch((): void => undefined);
  }

  public cancel(): void {
    this.playback?.abort();
    this.playback = null;
    if (this.audio !== null) {
      this.audio.pause();
      this.audio.removeAttribute("src");
    }
    this.fallback.cancel();
  }

  public async speak(text: string): Promise<void> {
    const voice = this.voice;
    if (text.trim() === "") return;
    if (voice === null || typeof Audio === "undefined") return this.fallback.speak(text);

    this.cancel();
    const playback = new AbortController();
    this.playback = playback;
    const sentences = splitIntoSentences(text);
    const pending = sentences.map((sentence: string): Promise<Blob> => this.load(sentence, voice));

    for (let index = 0; index < sentences.length; index += 1) {
      if (playback.signal.aborted) return;
      const sentence = sentences[index]!;
      try {
        const blob = await pending[index]!.catch((): Promise<Blob> => this.load(sentence, voice));
        if (playback.signal.aborted) return;
        await this.play(blob, playback.signal);
      } catch {
        if (playback.signal.aborted) return;
        await this.fallback.speak(sentence);
      }
    }
  }

  public preload(texts: readonly string[]): void {
    const voice = this.voice;
    if (voice === null) return;
    texts.flatMap(splitIntoSentences).forEach((sentence: string): void => {
      void this.load(sentence, voice).catch((): void => undefined);
    });
  }

  private load(sentence: string, voice: AssistantVoice): Promise<Blob> {
    const key = `${voice}|${sentence}`;
    const cached = this.cache.get(key);
    if (cached !== undefined) return cached;
    const request = this.fetchAudio(sentence, voice);
    request.catch((): void => {
      this.cache.delete(key);
    });
    this.cache.set(key, request);
    if (this.cache.size > maximumCachedSentences) {
      const oldest = this.cache.keys().next().value;
      if (oldest !== undefined) this.cache.delete(oldest);
    }
    return request;
  }

  private play(blob: Blob, signal: AbortSignal): Promise<void> {
    const audio = this.getAudio();
    const url = URL.createObjectURL(blob);
    return new Promise<void>((resolve, reject): void => {
      const cleanUp = (): void => {
        audio.onended = null;
        audio.onerror = null;
        signal.removeEventListener("abort", onAbort);
        URL.revokeObjectURL(url);
      };
      const onAbort = (): void => {
        cleanUp();
        resolve();
      };
      audio.onended = (): void => {
        cleanUp();
        resolve();
      };
      audio.onerror = (): void => {
        cleanUp();
        reject(new Error("No se pudo reproducir la voz."));
      };
      signal.addEventListener("abort", onAbort);
      audio.src = url;
      audio.play().catch((error: unknown): void => {
        cleanUp();
        reject(error instanceof Error ? error : new Error("No se pudo reproducir la voz."));
      });
    });
  }

  private getAudio(): HTMLAudioElement {
    this.audio ??= new Audio();
    return this.audio;
  }
}

export function splitIntoSentences(text: string): string[] {
  const sentences = text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?…])\s+/)
    .filter((sentence: string): boolean => sentence.length > 0);
  return sentences.flatMap((sentence: string): string[] =>
    sentence.length <= 500 ? [sentence] : (sentence.match(/.{1,500}(\s|$)/g) ?? [sentence]).map((part) => part.trim()),
  );
}

let cachedSilentWav: string | null = null;

function silentWavDataUri(): string {
  if (cachedSilentWav !== null) return cachedSilentWav;
  const sampleRate = 8_000;
  const sampleCount = sampleRate / 20;
  const bytes = new Uint8Array(44 + sampleCount);
  const view = new DataView(bytes.buffer);
  const writeText = (offset: number, value: string): void => {
    for (let index = 0; index < value.length; index += 1) bytes[offset + index] = value.charCodeAt(index);
  };
  writeText(0, "RIFF");
  view.setUint32(4, 36 + sampleCount, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeText(36, "data");
  view.setUint32(40, sampleCount, true);
  bytes.fill(128, 44);
  let binary = "";
  bytes.forEach((byte: number): void => {
    binary += String.fromCharCode(byte);
  });
  cachedSilentWav = `data:audio/wav;base64,${btoa(binary)}`;
  return cachedSilentWav;
}
