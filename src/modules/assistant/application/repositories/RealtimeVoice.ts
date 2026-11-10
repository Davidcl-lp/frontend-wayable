
export interface RealtimeSessionCredentials {
  readonly clientSecret: string;
  readonly expiresAt: number;
  readonly model: string;
}

export interface RealtimeToolCall {
  readonly callId: string;
  readonly name: string;
  readonly arguments: string;
}

export interface RealtimeToolOutput {
  readonly callId: string;
  readonly output: string;
}

export interface RealtimeTranscriptLine {
  readonly role: "user" | "assistant";
  readonly text: string;
}

export type RealtimeVoiceEvent =
  | { readonly type: "ready" }
  | { readonly type: "user-speech-started" }
  | { readonly type: "user-speech-stopped"; readonly itemId: string | null }
  | { readonly type: "user-transcript"; readonly itemId: string | null; readonly text: string }
  | { readonly type: "reply-text"; readonly text: string; readonly isFinal: boolean }
  | { readonly type: "speaking-started" }
  | { readonly type: "speaking-stopped" }
  | { readonly type: "response-done"; readonly toolCalls: readonly RealtimeToolCall[]; readonly cancelled: boolean }
  | { readonly type: "error"; readonly message: string }
  | { readonly type: "closed" };

export interface RealtimeVoiceConnection {
  sendToolOutputs(outputs: readonly RealtimeToolOutput[]): void;
  sendText(text: string): void;
  addSystemNote(text: string): void;
  interrupt(): void;
  setMicrophoneMuted(muted: boolean): void;
  inputLevel(): number;
  outputLevel(): number;
  close(): void;
}

export interface RealtimeVoiceClient {
  readonly isSupported: boolean;
  unlock(): void;
  connect(
    credentials: RealtimeSessionCredentials,
    history: readonly RealtimeTranscriptLine[],
    onEvent: (event: RealtimeVoiceEvent) => void,
  ): Promise<RealtimeVoiceConnection>;
}
