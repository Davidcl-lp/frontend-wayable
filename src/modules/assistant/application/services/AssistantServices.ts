import {
  ConversationMessage,
  maximumConversationMessages,
} from "../../domain/models/AssistantConversation";
import {
  AssistantAvailability,
  AssistantRepository,
  AssistantToolExecutor,
  RealtimeSessionRequest,
} from "../repositories/AssistantRepository";
import { RealtimeSessionCredentials } from "../repositories/RealtimeVoice";

export interface AssistantTurnResult {
  readonly messages: readonly ConversationMessage[];
  readonly spokenReply: string;
  readonly endsConversation: boolean;
  readonly pausesListening: boolean;
}

const maximumToolRounds = 6;

export class RunAssistantTurnService {
  public constructor(private readonly repository: AssistantRepository) {}

  public async execute(
    history: readonly ConversationMessage[],
    userText: string,
    tools: AssistantToolExecutor,
    signal?: AbortSignal,
  ): Promise<AssistantTurnResult> {
    let messages: ConversationMessage[] = [...history, { role: "user", content: userText }];
    let endsConversation = false;
    let pausesListening = false;

    for (let round = 0; round < maximumToolRounds; round += 1) {
      const reply = await this.repository.continueConversation(
        { messages: trimHistory(messages), context: tools.getContext() },
        signal,
      );
      messages = [...messages, reply];

      if (reply.toolCalls.length === 0) {
        return { messages, spokenReply: reply.content ?? "", endsConversation, pausesListening };
      }

      for (const toolCall of reply.toolCalls) {
        const result = await tools.execute(toolCall.name, toolCall.arguments);
        endsConversation ||= result.endsConversation === true;
        pausesListening ||= result.pausesListening === true;
        messages = [...messages, { role: "tool", toolCallId: toolCall.id, content: result.content }];
      }
    }

    return {
      messages,
      spokenReply: "Lo siento, me he liado. ¿Me lo puedes decir de otra forma?",
      endsConversation,
      pausesListening,
    };
  }
}

export class TranscribeSpeechService {
  public constructor(private readonly repository: AssistantRepository) {}

  public async execute(recording: Blob, signal?: AbortSignal): Promise<string> {
    return (await this.repository.transcribe(recording, signal)).trim();
  }
}

export class CheckAssistantAvailabilityService {
  public constructor(private readonly repository: AssistantRepository) {}

  public execute(): Promise<AssistantAvailability> {
    return this.repository.getAvailability();
  }
}

export class SearchWebService {
  public constructor(private readonly repository: AssistantRepository) {}

  public execute(query: string, signal?: AbortSignal): Promise<string> {
    return this.repository.searchWeb(query.trim(), signal);
  }
}

export class CreateRealtimeSessionService {
  public constructor(private readonly repository: AssistantRepository) {}

  public execute(request: RealtimeSessionRequest, signal?: AbortSignal): Promise<RealtimeSessionCredentials> {
    return this.repository.createRealtimeSession(request, signal);
  }
}

export function trimHistory(messages: readonly ConversationMessage[]): readonly ConversationMessage[] {
  if (messages.length <= maximumConversationMessages) return messages;
  let start = messages.length - maximumConversationMessages;
  while (start < messages.length && messages[start]?.role !== "user") start += 1;
  return messages.slice(start);
}
