import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { GreetingStore } from "../application/repositories/GreetingStore";
import { RealtimeVoiceClient } from "../application/repositories/RealtimeVoice";
import { VoiceRecorder } from "../application/repositories/VoiceDevices";
import {
  CheckAssistantAvailabilityService,
  CreateRealtimeSessionService,
  SearchWebService,
  RunAssistantTurnService,
  TranscribeSpeechService,
} from "../application/services/AssistantServices";
import { BrowserSpeechSynthesizer, BrowserVoiceRecorder } from "../infrastructure/browser/BrowserVoiceDevices";
import { HttpAssistantRepository } from "../infrastructure/http/HttpAssistantRepository";
import { NaturalSpeechSynthesizer } from "../infrastructure/browser/NaturalSpeechSynthesizer";
import { SessionGreetingStore } from "../infrastructure/browser/SessionGreetingStore";
import { WebRtcRealtimeVoiceClient } from "../infrastructure/browser/WebRtcRealtimeVoiceClient";

export interface AssistantDependencies {
  readonly runAssistantTurnService: RunAssistantTurnService;
  readonly transcribeSpeechService: TranscribeSpeechService;
  readonly checkAssistantAvailabilityService: CheckAssistantAvailabilityService;
  readonly createRealtimeSessionService: CreateRealtimeSessionService;
  readonly realtimeVoiceClient: RealtimeVoiceClient;
  readonly greetingStore: GreetingStore;
  readonly voiceRecorder: VoiceRecorder;
  readonly speechSynthesizer: NaturalSpeechSynthesizer;
}

export function createSearchWebService(): SearchWebService {
  return new SearchWebService(new HttpAssistantRepository(publicEnvironment.apiBaseUrl));
}

export function createAssistantDependencies(): AssistantDependencies {
  const repository = new HttpAssistantRepository(publicEnvironment.apiBaseUrl);
  return {
    runAssistantTurnService: new RunAssistantTurnService(repository),
    transcribeSpeechService: new TranscribeSpeechService(repository),
    checkAssistantAvailabilityService: new CheckAssistantAvailabilityService(repository),
    createRealtimeSessionService: new CreateRealtimeSessionService(repository),
    realtimeVoiceClient: new WebRtcRealtimeVoiceClient(),
    greetingStore: new SessionGreetingStore(),
    voiceRecorder: new BrowserVoiceRecorder(),
    speechSynthesizer: new NaturalSpeechSynthesizer(
      (text, voice, signal) => repository.synthesize(text, voice, signal),
      new BrowserSpeechSynthesizer(),
    ),
  };
}
