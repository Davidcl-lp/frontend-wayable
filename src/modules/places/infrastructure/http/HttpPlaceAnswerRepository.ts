import {
  PlaceAnswerRepository,
  PlaceAnswerRequestError,
} from "../../application/repositories/PlaceAnswerRepository";
import {
  AccessibilityQuestionId,
  AccessibilityQuestionTally,
  isAccessibilityQuestionId,
  OwnPlaceAnswers,
  PlaceAnswersSummary,
} from "../../domain/models/AccessibilityQuestion";

type UnknownRecord = Record<string, unknown>;

export class HttpPlaceAnswerRepository implements PlaceAnswerRepository {
  public constructor(private readonly apiBaseUrl: string) {}

  public async getSummary(placeId: string, signal?: AbortSignal): Promise<PlaceAnswersSummary> {
    const body = await this.send(this.answersUrl(placeId), {
      headers: { Accept: "application/json" },
      ...(signal === undefined ? {} : { signal }),
    });
    return this.summary(body);
  }

  public async getOwn(accessToken: string, placeId: string, signal?: AbortSignal): Promise<OwnPlaceAnswers> {
    const body = await this.send(this.answersUrl(placeId, "/me"), {
      headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
      ...(signal === undefined ? {} : { signal }),
    });
    const answers = this.isRecord(body) && this.isRecord(body.answers) ? body.answers : {};
    const own: OwnPlaceAnswers = {};
    for (const [questionId, answer] of Object.entries(answers)) {
      if (isAccessibilityQuestionId(questionId) && typeof answer === "boolean") own[questionId] = answer;
    }
    return own;
  }

  public async answer(
    accessToken: string,
    placeId: string,
    questionId: AccessibilityQuestionId,
    answer: boolean | null,
  ): Promise<PlaceAnswersSummary> {
    const body = await this.send(this.answersUrl(placeId, `/me/${questionId}`), {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ answer }),
    });
    return this.summary(body);
  }

  private answersUrl(placeId: string, suffix = ""): URL {
    return new URL(`/api/place-details/${encodeURIComponent(placeId)}/answers${suffix}`, this.apiBaseUrl);
  }

  private async send(url: URL, init: RequestInit): Promise<unknown> {
    let response: Response;
    try {
      response = await fetch(url, init);
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
      throw new PlaceAnswerRequestError(0);
    }
    if (!response.ok) throw new PlaceAnswerRequestError(response.status);
    return response.json();
  }

  private summary(value: unknown): PlaceAnswersSummary {
    if (!this.isRecord(value)) throw new PlaceAnswerRequestError(502);
    const questions = Array.isArray(value.questions) ? value.questions : [];
    return {
      respondentCount: this.count(value.respondentCount),
      questions: questions.flatMap((question: unknown): AccessibilityQuestionTally[] => {
        if (
          !this.isRecord(question) ||
          typeof question.questionId !== "string" ||
          !isAccessibilityQuestionId(question.questionId)
        ) {
          return [];
        }
        return [{ questionId: question.questionId, yes: this.count(question.yes), no: this.count(question.no) }];
      }),
    };
  }

  private count(value: unknown): number {
    return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : 0;
  }

  private isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
}
