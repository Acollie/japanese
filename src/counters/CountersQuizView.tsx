import { useMemo, useState } from 'react';
import { counterObjects } from '../data/counterObjects';
import { objectCounters } from '../data/counters';
import type { QuizMode } from '../home/HomeView';
import { checkAnswer, toHiraganaAnswer } from '../quiz/kanaUtils';
import { MultipleChoiceOptions } from '../quiz/MultipleChoiceOptions';
import { TypedAnswerInput } from '../quiz/TypedAnswerInput';
import { acceptedCounters, buildPools, generateDistractors, pickQuestion } from './QuestionGenerator';
import type { Question } from './QuestionGenerator';
import { recordAnswer } from './progressStore';
import type { CounterEntry } from './types';

interface CountersQuizViewProps {
  mode: QuizMode;
  counterIds: string[];
  onExit: () => void;
}

interface Feedback {
  wasCorrect: boolean;
  correct: CounterEntry;
  yourAnswer: string;
  /** Copied off the answered object so it survives the move to the next question. */
  note?: string;
  /** Counters beyond the primary answer that also graded as correct. */
  alsoAccepted: CounterEntry[];
}

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

function buildChoices(question: Question, counterPool: CounterEntry[]): CounterEntry[] {
  const distractors = generateDistractors(counterPool, question, 3, Math.random, objectCounters);
  return shuffle([question.answer, ...distractors]);
}

export function CountersQuizView({ mode, counterIds, onExit }: CountersQuizViewProps) {
  const { counterPool, objectPool } = useMemo(
    () => buildPools(objectCounters, counterObjects, counterIds),
    [counterIds],
  );

  const [question, setQuestion] = useState<Question>(() => pickQuestion(objectPool, counterPool));
  const accepted = useMemo(() => acceptedCounters(question, objectCounters), [question]);
  const [choices, setChoices] = useState<CounterEntry[]>(() => buildChoices(question, counterPool));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, attempts: 0 });

  function nextQuestion() {
    const next = pickQuestion(objectPool, counterPool);
    setQuestion(next);
    setChoices(buildChoices(next, counterPool));
    setFeedback(null);
    setSelected(null);
  }

  function submitAnswer(wasCorrect: boolean, yourAnswer: string) {
    recordAnswer(question.object, question.answer, wasCorrect);
    setScore((s) => ({ correct: s.correct + (wasCorrect ? 1 : 0), attempts: s.attempts + 1 }));
    setFeedback({
      wasCorrect,
      correct: question.answer,
      yourAnswer,
      note: question.object.note,
      alsoAccepted: accepted.slice(1),
    });
  }

  function handleTypedSubmit(value: string) {
    submitAnswer(
      accepted.some((c) => checkAnswer(value, c)),
      toHiraganaAnswer(value),
    );
  }

  function handleChoiceSelect(kana: string) {
    setSelected(kana);
    const chosen = choices.find((c) => c.kana === kana);
    const display = chosen && chosen.kanji !== chosen.kana ? `${chosen.kanji} (${chosen.kana})` : kana;
    submitAnswer(
      accepted.some((c) => c.kana === kana),
      display,
    );
  }

  return (
    <div className="flex flex-col gap-8 px-6 pt-6 pb-12 sm:px-8">
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="text-fg-muted hover:text-fg cursor-pointer text-[14px] transition-colors"
          onClick={onExit}
        >
          ← Home
        </button>
        <span className="flex items-baseline gap-2 text-[13px]">
          <span className="text-fg-subtle">Score</span>
          <span className="text-fg font-mono tabular-nums">
            {score.correct} / {score.attempts}
          </span>
        </span>
      </div>

      {/* Keyed on the question so a new prompt visibly replaces the old one. */}
      <div
        key={`${question.object.kanji}:${question.answer.id}`}
        className="anim-swap flex flex-col items-center gap-2 text-center"
      >
        <p className="text-accent-text text-[13px] font-medium">Which counter?</p>
        {/* Decorative: the kanji, kana and meaning below carry the question. */}
        <p className="text-6xl leading-none" aria-hidden="true">
          {question.object.emoji}
        </p>
        <p className="text-fg mt-1 text-2xl tracking-tight">
          {question.object.kanji === question.object.kana
            ? question.object.kana
            : `${question.object.kanji} (${question.object.kana})`}
        </p>
        <p className="text-fg-muted text-[15px]">{question.object.meaning}</p>
      </div>

      <div className="border-line flex flex-col gap-4 border-t pt-7">
        {mode === 'typed' ? (
          <TypedAnswerInput disabled={!!feedback} onSubmit={handleTypedSubmit} />
        ) : (
          <MultipleChoiceOptions
            options={choices}
            disabled={!!feedback}
            selected={selected}
            correctKana={question.answer.kana}
            onSelect={handleChoiceSelect}
          />
        )}

        {feedback && (
          <div
            className={`anim-verdict rounded-panel border p-4 ${
              feedback.wasCorrect ? 'border-correct-line bg-correct-soft' : 'border-wrong-line bg-wrong-soft'
            }`}
          >
            <p className={`text-[13px] font-medium ${feedback.wasCorrect ? 'text-correct' : 'text-wrong'}`}>
              {feedback.wasCorrect ? 'Correct' : 'Not quite'}
            </p>
            <p className="text-fg-muted mt-1.5 text-[13px]">
              Question: Which counter for{' '}
              {question.object.kanji === question.object.kana
                ? question.object.kana
                : `${question.object.kanji} (${question.object.kana})`}{' '}
              — {question.object.meaning}?
            </p>
            {!feedback.wasCorrect && (
              <p className="text-fg-muted mt-1.5 text-[13px]">You answered {feedback.yourAnswer}</p>
            )}
            <p className="text-fg mt-2 text-xl">
              Answer: {feedback.correct.kanji} ({feedback.correct.kana})
            </p>
            <p className="text-fg-muted mt-1 text-[13px]">{feedback.correct.usage}</p>
            {feedback.alsoAccepted.length > 0 && (
              <p className="text-fg-muted mt-1 text-[13px]">
                Also accepted: {feedback.alsoAccepted.map((c) => `${c.kanji} (${c.kana})`).join(', ')}
              </p>
            )}
            {feedback.note && (
              <p className="text-fg-muted mt-2 max-w-[46ch] text-[13px] leading-snug">{feedback.note}</p>
            )}
            <button
              type="button"
              className="bg-accent text-accent-fg rounded-control mt-4 w-full cursor-pointer px-6 py-3 text-[15px] font-medium transition-colors active:translate-y-px"
              onClick={nextQuestion}
            >
              Next question
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
