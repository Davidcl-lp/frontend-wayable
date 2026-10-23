
export interface AssistantToolCall {
  readonly id: string;
  readonly name: string;
  readonly arguments: string;
}

export type ConversationMessage =
  | { readonly role: "user"; readonly content: string }
  | {
      readonly role: "assistant";
      readonly content: string | null;
      readonly toolCalls: readonly AssistantToolCall[];
    }
  | { readonly role: "tool"; readonly toolCallId: string; readonly content: string };

export type AssistantReplyMessage = Extract<ConversationMessage, { role: "assistant" }>;

export interface AssistantAppContext {
  readonly screen: string;
  readonly isSignedIn: boolean;
  readonly accessibilityProfiles: readonly string[];
  readonly origin: string | null;
  readonly destination: string | null;
  readonly hasRoute: boolean;
  readonly navigationMode: "planning" | "active" | "arrived";
}

export interface ToolExecutionResult {
  readonly content: string;
  readonly endsConversation?: boolean;
  readonly pausesListening?: boolean;
}

export const maximumConversationMessages = 36;
