import { useMemo, useState } from 'react';
import type { QuizMode } from '../home/HomeView';
import { checkAnswer, toHiraganaAnswer } from '../quiz/kanaUtils';
import { MultipleChoiceOptions } from '../quiz/MultipleChoiceOptions';
import { TypedAnswerInput } from '../quiz/TypedAnswerInput';
import { buildCounterPool, countableCounters, generateDistractors, pickQuestion } from './QuestionGenerator';
import type { CountingQuestion } from './QuestionGenerator';
import { recordAnswer } from './progressStore';

interface CountingQuizViewProps {
  mode: QuizMode;
  counterIds: string[];
  onExit: () => void;
}

interface Feedback {
  wasCorrect: boolean;
  answer: string;
  alsoAccepted: string[];
  yourAnswer: string;
}

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

/** MultipleChoiceOptions renders `kanji` only when it differs from `kana`; readings are kana-only. */
function asOption(reading: string) {
  return { kanji: reading, kana: reading };
}

export function CountingQuizView({ mode, counterIds, onExit }: CountingQuizViewProps) {
  const counterPool = useMemo(() => buildCounterPool(counterIds), [counterIds]);

  const [question, setQuestion] = useState<CountingQuestion>(() => pickQuestion(counterPool));
  const [choices, setChoices] = useState<string[]>(() => buildChoices(question, counterPool));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, attempts: 0 });

  function buildChoices(q: CountingQuestion, pool: typeof counterPool): string[] {
    return shuffle([q.answer, ...generateDistractors(pool, q, 3, Math.random, countableCounters)]);
  }

  function nextQuestion() {
    const next = pickQuestion(counterPool);
    setQuestion(next);
    setChoices(buildChoices(next, counterPool));
    setFeedback(null);
    setSelected(null);
  }

  function submitAnswer(wasCorrect: boolean, yourAnswer: string) {
    recordAnswer(question.counter.id, question.n, wasCorrect);
    setScore((s) => ({ correct: s.correct + (wasCorrect ? 1 : 0), attempts: s.attempts + 1 }));
    setFeedback({ wasCorrect, answer: question.answer, alsoAccepted: question.alsoAccepted, yourAnswer });
  }

  function handleTypedSubmit(value: string) {
    const allowed = [question.answer, ...question.alsoAccepted];
    submitAnswer(
      allowed.some((reading) => checkAnswer(value, asOption(reading))),
      toHiraganaAnswer(value),
    );
  }

  function handleChoiceSelect(kana: string) {
    setSelected(kana);
    submitAnswer(kana === question.answer || question.alsoAccepted.includes(kana), kana);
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
        key={`${question.counter.id}:${question.n}`}
        className="anim-swap flex flex-col items-center gap-2 text-center"
      >
        <p className="text-accent-text text-[13px] font-medium">How do you say it?</p>
        <p className="text-fg text-6xl leading-none tracking-tight">
          {question.n}
          {question.counter.kanji}
        </p>
        <p className="text-fg-muted mt-1 text-[15px]">{question.counter.usage}</p>
      </div>

      <div className="border-line flex flex-col gap-4 border-t pt-7">
        {mode === 'typed' ? (
          <TypedAnswerInput disabled={!!feedback} onSubmit={handleTypedSubmit} />
        ) : (
          <MultipleChoiceOptions
            options={choices.map(asOption)}
            disabled={!!feedback}
            selected={selected}
            correctKana={question.answer}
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
              Question: How do you say {question.n}
              {question.counter.kanji}? — {question.counter.usage}
            </p>
            {!feedback.wasCorrect && (
              <p className="text-fg-muted mt-1.5 text-[13px]">You answered {feedback.yourAnswer}</p>
            )}
            <p className="text-fg mt-2 text-xl">
              Answer: {question.n}
              {question.counter.kanji} ({feedback.answer})
            </p>
            {feedback.alsoAccepted.length > 0 && (
              <p className="text-fg-muted mt-1 text-[13px]">Also said: {feedback.alsoAccepted.join('、')}</p>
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
