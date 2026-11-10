"use client";

import { useRef, useState } from "react";
import { FiCheck, FiHelpCircle, FiX } from "react-icons/fi";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { AccessibilityProfileType } from "@/modules/navigation/domain/models/AccessibilityProfile";
import { Badge } from "@/shared/components/Badge";
import { Button, ButtonLink } from "@/shared/components/Button";
import { ChoiceGroup, toYesNo, YesNoValue, yesNoOptions } from "@/shared/components/ChoiceGroup";
import { Notice } from "@/shared/components/Notice";
import {
  AccessibilityQuestion,
  AccessibilityQuestionGroup,
  AccessibilityQuestionId,
  AccessibilityQuestionTally,
  orderQuestionGroups,
} from "../../domain/models/AccessibilityQuestion";
import { PlaceAnswersState, usePlaceAnswers } from "../hooks/usePlaceAnswers";

export interface PlaceQuestionsSectionProps {
  readonly placeId: string;
  readonly profiles: readonly AccessibilityProfileType[];
}

export function PlaceQuestionsSection({ placeId, profiles }: PlaceQuestionsSectionProps): React.JSX.Element {
  const authentication = useAuthentication();
  const answers = usePlaceAnswers(placeId);
  const [statusMessage, setStatusMessage] = useState("");
  const groups = orderQuestionGroups(profiles);
  const canAnswer = authentication.status === "authenticated";
  const loginHref = `/login?volver=${encodeURIComponent(`/lugar/${placeId}`)}`;
  const respondents = answers.summary.respondentCount;

  async function saveAnswer(question: AccessibilityQuestion, value: boolean | null): Promise<void> {
    try {
      await answers.answer(question.id, value);
      setStatusMessage(value === null ? "Respuesta borrada." : "Respuesta guardada.");
    } catch (error: unknown) {
      setStatusMessage(error instanceof Error ? error.message : "No se pudo guardar tu respuesta.");
    }
  }

  return (
    <section className="place-card__section" aria-labelledby="place-questions">
      <h2 id="place-questions" className="section-title">Preguntas de accesibilidad</h2>
      <p className="screen-note">
        {answers.status === "ready" && respondents > 0
          ? `Respuestas de ${respondents === 1 ? "1 persona" : `${respondents} personas`} que han estado aquí.`
          : "Lo que sabe la comunidad sobre este sitio. ¿Has estado? Ayuda a otras personas respondiendo."}
      </p>

      {answers.status === "unavailable" && (
        <Notice tone="warning" role="status">No se pudieron cargar las respuestas.</Notice>
      )}

      {authentication.status === "unauthenticated" && (
        <ButtonLink href={loginHref} variant="secondary" size="medium" fullWidth>
          Inicia sesión para responder
        </ButtonLink>
      )}

      <p className="sr-only" role="status" aria-live="polite">{statusMessage}</p>

      <div className="place-questions">
        {groups.map((group: AccessibilityQuestionGroup, index: number): React.JSX.Element => (
          <QuestionGroup
            key={group.id}
            group={group}
            answers={answers}
            canAnswer={canAnswer}
            initiallyOpen={
              profiles.length === 0
                ? index === 0
                : group.profiles.some((profile: AccessibilityProfileType): boolean => profiles.includes(profile))
            }
            onAnswer={saveAnswer}
          />
        ))}
      </div>
    </section>
  );
}

interface QuestionGroupProps {
  readonly group: AccessibilityQuestionGroup;
  readonly answers: PlaceAnswersState;
  readonly canAnswer: boolean;
  readonly initiallyOpen: boolean;
  onAnswer(question: AccessibilityQuestion, value: boolean | null): Promise<void>;
}

function QuestionGroup({ group, answers, canAnswer, initiallyOpen, onAnswer }: QuestionGroupProps): React.JSX.Element {
  const answeredCount = group.questions.filter(
    (question: AccessibilityQuestion): boolean => findTally(answers, question.id) !== null,
  ).length;

  return (
    <details className="place-questions__group" open={initiallyOpen}>
      <summary>
        <span className="place-questions__group-title">{group.title}</span>
        <span className="place-questions__group-count">
          {answeredCount === 0 ? "Sin respuestas" : `${answeredCount} de ${group.questions.length} con respuesta`}
        </span>
      </summary>
      <ul className="place-questions__list">
        {group.questions.map((question: AccessibilityQuestion): React.JSX.Element => (
          <li key={question.id} className="place-question">
            <QuestionItem
              question={question}
              tally={findTally(answers, question.id)}
              ownAnswer={answers.ownAnswers[question.id] ?? null}
              canAnswer={canAnswer}
              onAnswer={onAnswer}
            />
          </li>
        ))}
      </ul>
    </details>
  );
}

interface QuestionItemProps {
  readonly question: AccessibilityQuestion;
  readonly tally: AccessibilityQuestionTally | null;
  readonly ownAnswer: boolean | null;
  readonly canAnswer: boolean;
  onAnswer(question: AccessibilityQuestion, value: boolean | null): Promise<void>;
}

function QuestionItem({ question, tally, ownAnswer, canAnswer, onAnswer }: QuestionItemProps): React.JSX.Element {
  const result = <CommunityResult tally={tally} />;
  const answerArea = useRef<HTMLDivElement>(null);

  if (!canAnswer) {
    return (
      <>
        <p className="place-question__text">{question.text}</p>
        {question.hint !== undefined && <p className="place-question__hint">{question.hint}</p>}
        {result}
      </>
    );
  }

  return (
    <div ref={answerArea} className="place-question__answer">
      <ChoiceGroup<YesNoValue>
        name={`question-${question.id}`}
        legend={question.text}
        hint={
          <>
            {question.hint !== undefined && <span className="place-question__hint">{question.hint}</span>}
            {result}
          </>
        }
        options={yesNoOptions}
        value={ownAnswer === null ? null : toYesNo(ownAnswer)}
        onChange={(value: YesNoValue): void => {
          void onAnswer(question, value === "yes");
        }}
      />
      {ownAnswer !== null && (
        <Button
          variant="ghost"
          size="small"
          className="place-question__clear"
          onClick={(): void => {
            answerArea.current?.querySelector<HTMLInputElement>("input")?.focus();
            void onAnswer(question, null);
          }}
        >
          No lo sé, quitar mi respuesta
        </Button>
      )}
    </div>
  );
}

function CommunityResult({ tally }: { readonly tally: AccessibilityQuestionTally | null }): React.JSX.Element {
  if (tally === null) {
    return <span className="place-question__result">Nadie ha respondido todavía.</span>;
  }
  const total = tally.yes + tally.no;
  const people = (count: number): string => (count === 1 ? "1 persona" : `${count} personas`);
  return (
    <span className="place-question__result">
      {tally.yes > tally.no ? (
        <Badge tone="brand" icon={<FiCheck />}>Sí</Badge>
      ) : tally.no > tally.yes ? (
        <Badge tone="warning" icon={<FiX />}>No</Badge>
      ) : (
        <Badge tone="neutral" icon={<FiHelpCircle />}>No está claro</Badge>
      )}
      <span>
        {tally.yes === tally.no
          ? `${people(tally.yes)} dice${tally.yes === 1 ? "" : "n"} que sí y ${people(tally.no)} que no`
          : total === 1
            ? "Según 1 persona"
            : `Según ${Math.max(tally.yes, tally.no)} de ${total} personas`}
      </span>
    </span>
  );
}

function findTally(answers: PlaceAnswersState, questionId: AccessibilityQuestionId): AccessibilityQuestionTally | null {
  return answers.summary.questions.find(
    (tally: AccessibilityQuestionTally): boolean => tally.questionId === questionId,
  ) ?? null;
}
