import {
  AccessibilityQuestionId,
  OwnPlaceAnswers,
  PlaceAnswersSummary,
} from "../../domain/models/AccessibilityQuestion";
import { PlaceAnswerRepository } from "../repositories/PlaceAnswerRepository";

export class GetPlaceAnswersService {
  public constructor(private readonly repository: PlaceAnswerRepository) {}

  public execute(placeId: string, signal?: AbortSignal): Promise<PlaceAnswersSummary> {
    return this.repository.getSummary(placeId, signal);
  }
}

export class GetOwnPlaceAnswersService {
  public constructor(private readonly repository: PlaceAnswerRepository) {}

  public execute(accessToken: string, placeId: string, signal?: AbortSignal): Promise<OwnPlaceAnswers> {
    return this.repository.getOwn(accessToken, placeId, signal);
  }
}

export class AnswerPlaceQuestionService {
  public constructor(private readonly repository: PlaceAnswerRepository) {}

  public execute(
    accessToken: string,
    placeId: string,
    questionId: AccessibilityQuestionId,
    answer: boolean | null,
  ): Promise<PlaceAnswersSummary> {
    return this.repository.answer(accessToken, placeId, questionId, answer);
  }
}
