export interface VoiceRecorder {
  readonly isSupported: boolean;
  recordUtterance(signal?: AbortSignal): Promise<Blob | null>;
  release(): void;
}

export interface SpeechSynthesizer {
  readonly isSupported: boolean;
  speak(text: string): Promise<void>;
  cancel(): void;
  unlock(): void;
  preload?(texts: readonly string[]): void;
}
