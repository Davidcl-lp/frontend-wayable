import {
  AccessibilityQuestionId,
  OwnPlaceAnswers,
  PlaceAnswersSummary,
} from "../../domain/models/AccessibilityQuestion";

export interface PlaceAnswerRepository {
  getSummary(placeId: string, signal?: AbortSignal): Promise<PlaceAnswersSummary>;
  getOwn(accessToken: string, placeId: string, signal?: AbortSignal): Promise<OwnPlaceAnswers>;
  answer(
    accessToken: string,
    placeId: string,
    questionId: AccessibilityQuestionId,
    answer: boolean | null,
  ): Promise<PlaceAnswersSummary>;
}

export class PlaceAnswerRequestError extends Error {
  public constructor(public readonly status: number) {
    super(`Answer request failed with status ${status}.`);
    this.name = "PlaceAnswerRequestError";
  }
}
