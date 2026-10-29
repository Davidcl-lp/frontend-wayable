import {
  RealtimeSessionCredentials,
  RealtimeToolCall,
  RealtimeToolOutput,
  RealtimeTranscriptLine,
  RealtimeVoiceClient,
  RealtimeVoiceConnection,
  RealtimeVoiceEvent,
} from "../../application/repositories/RealtimeVoice";

const callsEndpoint = "https://api.openai.com/v1/realtime/calls";
const ignoredErrorCodes = new Set(["response_cancel_not_active", "conversation_already_has_active_response"]);

type UnknownRecord = Record<string, unknown>;

export class WebRtcRealtimeVoiceClient implements RealtimeVoiceClient {
  private audioElement: HTMLAudioElement | null = null;

  public get isSupported(): boolean {
    return (
      typeof window !== "undefined" &&
      typeof RTCPeerConnection !== "undefined" &&
      navigator.mediaDevices?.getUserMedia !== undefined
    );
  }

  public unlock(): void {
    const element = this.ensureAudioElement();
    void element.play().catch((): void => undefined);
  }

  public async connect(
    credentials: RealtimeSessionCredentials,
    history: readonly RealtimeTranscriptLine[],
    onEvent: (event: RealtimeVoiceEvent) => void,
  ): Promise<RealtimeVoiceConnection> {
    const microphone = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
    const peer = new RTCPeerConnection();
    const audioElement = this.ensureAudioElement();
    const meters = new LevelMeters();
    meters.attachInput(microphone);

    peer.ontrack = (event: RTCTrackEvent): void => {
      const [stream] = event.streams;
      if (stream === undefined) return;
      audioElement.srcObject = stream;
      audioElement.muted = false;
      void audioElement.play().catch((): void => undefined);
      meters.attachOutput(stream);
    };
    for (const track of microphone.getTracks()) peer.addTrack(track, microphone);

    const channel = peer.createDataChannel("oai-events");
    const connection = new WebRtcRealtimeConnection(peer, channel, microphone, meters, audioElement, onEvent);

    try {
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      const response = await fetch(callsEndpoint, {
        method: "POST",
        body: offer.sdp ?? "",
        headers: { Authorization: `Bearer ${credentials.clientSecret}`, "Content-Type": "application/sdp" },
      });
      if (!response.ok) throw new Error(`Realtime connection failed with status ${response.status}`);
      await peer.setRemoteDescription({ type: "answer", sdp: await response.text() });
      await waitForOpen(channel);
    } catch (error: unknown) {
      connection.close();
      throw error;
    }

    connection.replayHistory(history);
    onEvent({ type: "ready" });
    return connection;
  }

  private ensureAudioElement(): HTMLAudioElement {
    if (this.audioElement === null) {
      const element = new Audio();
      element.autoplay = true;
      element.setAttribute("playsinline", "");
      this.audioElement = element;
    }
    return this.audioElement;
  }
}

class WebRtcRealtimeConnection implements RealtimeVoiceConnection {
  private isClosed = false;
  private replyText = "";

  public constructor(
    private readonly peer: RTCPeerConnection,
    private readonly channel: RTCDataChannel,
    private readonly microphone: MediaStream,
    private readonly meters: LevelMeters,
    private readonly audioElement: HTMLAudioElement,
    private readonly onEvent: (event: RealtimeVoiceEvent) => void,
  ) {
    channel.addEventListener("message", (message: MessageEvent): void => {
      if (typeof message.data === "string") this.handleServerEvent(message.data);
    });
    channel.addEventListener("close", (): void => this.close());
    peer.addEventListener("connectionstatechange", (): void => {
      if (peer.connectionState === "failed" || peer.connectionState === "closed") this.close();
    });
  }

  public replayHistory(history: readonly RealtimeTranscriptLine[]): void {
    for (const line of history) {
      this.send({
        type: "conversation.item.create",
        item: {
          type: "message",
          role: line.role,
          content: [{ type: line.role === "user" ? "input_text" : "output_text", text: line.text }],
        },
      });
    }
  }

  public sendToolOutputs(outputs: readonly RealtimeToolOutput[]): void {
    for (const output of outputs) {
      this.send({
        type: "conversation.item.create",
        item: { type: "function_call_output", call_id: output.callId, output: output.output },
      });
    }
    this.send({ type: "response.create" });
  }

  public sendText(text: string): void {
    this.interrupt();
    this.send({
      type: "conversation.item.create",
      item: { type: "message", role: "user", content: [{ type: "input_text", text }] },
    });
    this.send({ type: "response.create" });
  }

  public addSystemNote(text: string): void {
    this.send({
      type: "conversation.item.create",
      item: { type: "message", role: "system", content: [{ type: "input_text", text }] },
    });
  }

  public interrupt(): void {
    this.send({ type: "response.cancel" });
    this.send({ type: "output_audio_buffer.clear" });
  }

  public setMicrophoneMuted(muted: boolean): void {
    for (const track of this.microphone.getAudioTracks()) track.enabled = !muted;
  }

  public inputLevel(): number {
    return this.meters.inputLevel();
  }

  public outputLevel(): number {
    return this.meters.outputLevel();
  }

  public close(): void {
    if (this.isClosed) return;
    this.isClosed = true;
    try {
      this.channel.close();
    } catch {
    }
    this.peer.close();
    for (const track of this.microphone.getTracks()) track.stop();
    this.audioElement.srcObject = null;
    this.meters.dispose();
    this.onEvent({ type: "closed" });
  }

  private send(event: UnknownRecord): void {
    if (this.isClosed || this.channel.readyState !== "open") return;
    this.channel.send(JSON.stringify(event));
  }

  private handleServerEvent(data: string): void {
    let event: unknown;
    try {
      event = JSON.parse(data);
    } catch {
      return;
    }
    if (!isRecord(event) || typeof event.type !== "string") return;

    switch (event.type) {
      case "input_audio_buffer.speech_started":
        this.onEvent({ type: "user-speech-started" });
        return;
      case "input_audio_buffer.speech_stopped":
        this.onEvent({ type: "user-speech-stopped", itemId: readItemId(event) });
        return;
      case "conversation.item.input_audio_transcription.completed":
        this.onEvent({
          type: "user-transcript",
          itemId: readItemId(event),
          text: typeof event.transcript === "string" ? event.transcript.trim() : "",
        });
        return;
      case "conversation.item.input_audio_transcription.failed":
        this.onEvent({ type: "user-transcript", itemId: readItemId(event), text: "" });
        return;
      case "response.created":
        this.replyText = "";
        return;
      case "response.output_audio_transcript.delta":
      case "response.audio_transcript.delta":
        if (typeof event.delta === "string") {
          this.replyText += event.delta;
          this.onEvent({ type: "reply-text", text: this.replyText, isFinal: false });
        }
        return;
      case "response.output_audio_transcript.done":
      case "response.audio_transcript.done":
        if (typeof event.transcript === "string") {
          this.replyText = event.transcript;
          this.onEvent({ type: "reply-text", text: event.transcript, isFinal: true });
        }
        return;
      case "output_audio_buffer.started":
        this.onEvent({ type: "speaking-started" });
        return;
      case "output_audio_buffer.stopped":
      case "output_audio_buffer.cleared":
        this.onEvent({ type: "speaking-stopped" });
        return;
      case "response.done":
        this.onEvent(parseResponseDone(event));
        return;
      case "error": {
        const error = isRecord(event.error) ? event.error : {};
        if (typeof error.code === "string" && ignoredErrorCodes.has(error.code)) return;
        this.onEvent({ type: "error", message: typeof error.message === "string" ? error.message : "Realtime error" });
        return;
      }
      default:
        return;
    }
  }
}

function parseResponseDone(event: UnknownRecord): RealtimeVoiceEvent {
  const response = isRecord(event.response) ? event.response : {};
  const output = Array.isArray(response.output) ? response.output : [];
  const toolCalls = output.flatMap((item: unknown): RealtimeToolCall[] =>
    isRecord(item) &&
    item.type === "function_call" &&
    typeof item.call_id === "string" &&
    typeof item.name === "string" &&
    typeof item.arguments === "string"
      ? [{ callId: item.call_id, name: item.name, arguments: item.arguments }]
      : [],
  );
  return { type: "response-done", toolCalls, cancelled: response.status === "cancelled" };
}

function readItemId(event: UnknownRecord): string | null {
  return typeof event.item_id === "string" ? event.item_id : null;
}

function waitForOpen(channel: RTCDataChannel): Promise<void> {
  if (channel.readyState === "open") return Promise.resolve();
  return new Promise<void>((resolve: () => void, reject: (reason: Error) => void): void => {
    const timeout = window.setTimeout((): void => reject(new Error("Realtime data channel timeout")), 10_000);
    channel.addEventListener("open", (): void => {
      window.clearTimeout(timeout);
      resolve();
    });
    channel.addEventListener("error", (): void => {
      window.clearTimeout(timeout);
      reject(new Error("Realtime data channel error"));
    });
  });
}

class LevelMeters {
  private context: AudioContext | null = null;
  private input: AnalyserNode | null = null;
  private output: AnalyserNode | null = null;
  private readonly samples = new Uint8Array(512);

  public attachInput(stream: MediaStream): void {
    this.input = this.createAnalyser(stream);
  }

  public attachOutput(stream: MediaStream): void {
    this.output = this.createAnalyser(stream);
  }

  public inputLevel(): number {
    return this.read(this.input);
  }

  public outputLevel(): number {
    return this.read(this.output);
  }

  public dispose(): void {
    void this.context?.close().catch((): void => undefined);
    this.context = null;
    this.input = null;
    this.output = null;
  }

  private createAnalyser(stream: MediaStream): AnalyserNode | null {
    try {
      this.context ??= new AudioContext();
      void this.context.resume().catch((): void => undefined);
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 512;
      this.context.createMediaStreamSource(stream).connect(analyser);
      return analyser;
    } catch {
      return null;
    }
  }

  private read(analyser: AnalyserNode | null): number {
    if (analyser === null) return 0;
    analyser.getByteTimeDomainData(this.samples);
    let sum = 0;
    for (const sample of this.samples) {
      const centred = (sample - 128) / 128;
      sum += centred * centred;
    }
    return Math.min(1, Math.sqrt(sum / this.samples.length) * 5);
  }
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}
