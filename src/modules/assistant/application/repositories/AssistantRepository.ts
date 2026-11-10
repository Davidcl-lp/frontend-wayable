import {
  AssistantAppContext,
  AssistantReplyMessage,
  ConversationMessage,
} from "../../domain/models/AssistantConversation";
import { AssistantVoice } from "../../domain/models/AssistantVoice";
import { RealtimeSessionCredentials } from "./RealtimeVoice";

export interface AssistantTurnRequest {
  readonly messages: readonly ConversationMessage[];
  readonly context: AssistantAppContext;
}

export interface AssistantAvailability {
  readonly available: boolean;
  readonly realtime: boolean;
}

export interface RealtimeSessionRequest {
  readonly voice: AssistantVoice;
  readonly context: AssistantAppContext;
}

export interface AssistantRepository {
  getAvailability(): Promise<AssistantAvailability>;
  createRealtimeSession(request: RealtimeSessionRequest, signal?: AbortSignal): Promise<RealtimeSessionCredentials>;
  continueConversation(request: AssistantTurnRequest, signal?: AbortSignal): Promise<AssistantReplyMessage>;
  transcribe(recording: Blob, signal?: AbortSignal): Promise<string>;
  searchWeb(query: string, signal?: AbortSignal): Promise<string>;
  synthesize(text: string, voice: AssistantVoice, signal?: AbortSignal): Promise<Blob>;
}

export interface AssistantToolExecutor {
  execute(
    name: string,
    argumentsJson: string,
  ): Promise<{ content: string; endsConversation?: boolean; pausesListening?: boolean }>;
  getContext(): AssistantAppContext;
}
