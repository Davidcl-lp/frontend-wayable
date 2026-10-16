"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { PlaceAnswerRequestError } from "../../application/repositories/PlaceAnswerRepository";
import { createPlaceDependencies, PlaceDependencies } from "../../composition/createPlaceDependencies";
import {
  AccessibilityQuestionId,
  OwnPlaceAnswers,
  PlaceAnswersSummary,
} from "../../domain/models/AccessibilityQuestion";

export interface PlaceAnswersState {
  readonly status: "loading" | "ready" | "unavailable";
  readonly summary: PlaceAnswersSummary;
  readonly ownAnswers: OwnPlaceAnswers;
  answer(questionId: AccessibilityQuestionId, answer: boolean | null): Promise<void>;
}

const emptySummary: PlaceAnswersSummary = { respondentCount: 0, questions: [] };

function describeFailure(error: unknown): string {
  if (error instanceof PlaceAnswerRequestError) {
    if (error.status === 401) return "Tu sesión ha caducado. Vuelve a iniciar sesión.";
    if (error.status === 404) return "Este lugar ya no está en el mapa.";
    if (error.status === 429) return "Has hecho muchos cambios seguidos. Espera unos minutos.";
    if (error.status === 0) return "No hay conexión. Tu respuesta no se ha guardado.";
  }
  return "No se pudo guardar tu respuesta. Inténtalo de nuevo.";
}

interface LoadedAnswers {
  readonly placeId: string;
  readonly status: PlaceAnswersState["status"];
  readonly summary: PlaceAnswersSummary;
}

interface LoadedOwnAnswers {
  readonly key: string;
  readonly answers: OwnPlaceAnswers;
}

export function usePlaceAnswers(placeId: string): PlaceAnswersState {
  const dependencies = useMemo((): PlaceDependencies => createPlaceDependencies(), []);
  const { accessToken, user } = useAuthentication();
  const [loaded, setLoaded] = useState<LoadedAnswers | null>(null);
  const ownKey = user === null ? null : `${user.id}|${placeId}`;
  const [own, setOwn] = useState<LoadedOwnAnswers | null>(null);

  useEffect((): (() => void) => {
    const controller = new AbortController();
    dependencies.getPlaceAnswersService
      .execute(placeId, controller.signal)
      .then((summary: PlaceAnswersSummary): void => setLoaded({ placeId, status: "ready", summary }))
      .catch((): void => {
        if (!controller.signal.aborted) setLoaded({ placeId, status: "unavailable", summary: emptySummary });
      });
    return (): void => controller.abort();
  }, [dependencies, placeId]);

  useEffect((): (() => void) | undefined => {
    if (accessToken === null || ownKey === null) return undefined;
    const controller = new AbortController();
    dependencies.getOwnPlaceAnswersService
      .execute(accessToken, placeId, controller.signal)
      .then((answers: OwnPlaceAnswers): void => setOwn({ key: ownKey, answers }))
      .catch((): void => undefined);
    return (): void => controller.abort();
  }, [accessToken, dependencies, ownKey, placeId]);

  const ownAnswers = useMemo(
    (): OwnPlaceAnswers => (own !== null && own.key === ownKey ? own.answers : {}),
    [own, ownKey],
  );

  const answer = useCallback(async (
    questionId: AccessibilityQuestionId,
    value: boolean | null,
  ): Promise<void> => {
    if (accessToken === null || ownKey === null) throw new Error("Inicia sesión para responder.");
    const previous = ownAnswers;
    const next: OwnPlaceAnswers = { ...previous };
    if (value === null) delete next[questionId];
    else next[questionId] = value;
    setOwn({ key: ownKey, answers: next });
    try {
      const summary = await dependencies.answerPlaceQuestionService.execute(accessToken, placeId, questionId, value);
      setLoaded({ placeId, status: "ready", summary });
    } catch (error: unknown) {
      setOwn({ key: ownKey, answers: previous });
      throw new Error(describeFailure(error));
    }
  }, [accessToken, dependencies, ownAnswers, ownKey, placeId]);

  const isCurrent = loaded !== null && loaded.placeId === placeId;
  return {
    status: isCurrent ? loaded.status : "loading",
    summary: isCurrent ? loaded.summary : emptySummary,
    ownAnswers,
    answer,
  };
}
