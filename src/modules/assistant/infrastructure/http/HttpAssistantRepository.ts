import {
  AssistantAvailability,
  AssistantRepository,
  AssistantTurnRequest,
  RealtimeSessionRequest,
} from "../../application/repositories/AssistantRepository";
import { RealtimeSessionCredentials } from "../../application/repositories/RealtimeVoice";
import { AssistantReplyMessage, AssistantToolCall } from "../../domain/models/AssistantConversation";
import { AssistantVoice } from "../../domain/models/AssistantVoice";

export class AssistantRequestError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = "AssistantRequestError";
  }
}

export class HttpAssistantRepository implements AssistantRepository {
  public constructor(private readonly apiBaseUrl: string) {}

  public async getAvailability(): Promise<AssistantAvailability> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/api/assistant/status`);
      if (!response.ok) return { available: false, realtime: false };
      const body: unknown = await response.json();
      const available = isRecord(body) && body.available === true;
      return { available, realtime: available && isRecord(body) && body.realtime === true };
    } catch {
      return { available: false, realtime: false };
    }
  }

  public async createRealtimeSession(
    request: RealtimeSessionRequest,
    signal?: AbortSignal,
  ): Promise<RealtimeSessionCredentials> {
    const response = await this.send(
      "/api/assistant/realtime-session",
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request) },
      signal,
    );
    const body: unknown = await response.json();
    if (
      !isRecord(body) ||
      typeof body.clientSecret !== "string" ||
      typeof body.expiresAt !== "number" ||
      typeof body.model !== "string"
    ) {
      throw new AssistantRequestError("La sesión de voz no es válida.");
    }
    return { clientSecret: body.clientSecret, expiresAt: body.expiresAt, model: body.model };
  }

  public async continueConversation(
    request: AssistantTurnRequest,
    signal?: AbortSignal,
  ): Promise<AssistantReplyMessage> {
    const response = await this.send(
      "/api/assistant/conversation",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      },
      signal,
    );
    return parseReply(await response.json());
  }

  public async transcribe(recording: Blob, signal?: AbortSignal): Promise<string> {
    const form = new FormData();
    form.append("audio", recording, `voz.${recording.type.includes("mp4") ? "mp4" : "webm"}`);
    const response = await this.send("/api/assistant/transcriptions", { method: "POST", body: form }, signal);
    const body: unknown = await response.json();
    if (!isRecord(body) || typeof body.text !== "string") {
      throw new AssistantRequestError("La transcripción no es válida.");
    }
    return body.text;
  }

  public async searchWeb(query: string, signal?: AbortSignal): Promise<string> {
    const response = await this.send(
      "/api/assistant/web-search",
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query }) },
      signal,
    );
    const body: unknown = await response.json();
    if (!isRecord(body) || typeof body.answer !== "string") {
      throw new AssistantRequestError("La búsqueda no es válida.");
    }
    return body.answer;
  }

  public async synthesize(text: string, voice: AssistantVoice, signal?: AbortSignal): Promise<Blob> {
    const response = await this.send(
      "/api/assistant/speech",
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, voice }) },
      signal,
    );
    return response.blob();
  }

  private async send(path: string, init: RequestInit, signal?: AbortSignal): Promise<Response> {
    const response = await fetch(`${this.apiBaseUrl}${path}`, { ...init, signal: signal ?? null });
    if (response.ok) return response;
    if (response.status === 429) {
      throw new AssistantRequestError("Estoy recibiendo demasiadas peticiones. Espera un momento y vuelve a intentarlo.");
    }
    throw new AssistantRequestError("El asistente no está disponible ahora mismo. Inténtalo más tarde.");
  }
}

function parseReply(value: unknown): AssistantReplyMessage {
  if (!isRecord(value) || !isRecord(value.message)) {
    throw new AssistantRequestError("La respuesta del asistente no es válida.");
  }
  const { content, toolCalls } = value.message;
  if ((content !== null && typeof content !== "string") || !Array.isArray(toolCalls)) {
    throw new AssistantRequestError("La respuesta del asistente no es válida.");
  }
  return {
    role: "assistant",
    content,
    toolCalls: toolCalls.map((toolCall: unknown): AssistantToolCall => {
      if (
        !isRecord(toolCall) ||
        typeof toolCall.id !== "string" ||
        typeof toolCall.name !== "string" ||
        typeof toolCall.arguments !== "string"
      ) {
        throw new AssistantRequestError("La respuesta del asistente no es válida.");
      }
      return { id: toolCall.id, name: toolCall.name, arguments: toolCall.arguments };
    }),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
