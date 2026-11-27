import { useMemo, useState } from 'react';
import { FORM_LABELS, QUIZ_FORMS } from '../conjugation/types';
import type { ConjugatedForm, FormId } from '../conjugation/types';
import { verbs } from '../data/verbs';
import { recordAnswer } from '../stats/progressStore';
import type { QuizMode } from '../home/HomeView';
import { checkAnswer, toHiraganaAnswer } from './kanaUtils';
import { generateDistractors, pickQuestion } from './QuestionGenerator';
import type { Question } from './QuestionGenerator';
import { MultipleChoiceOptions } from './MultipleChoiceOptions';
import { TypedAnswerInput } from './TypedAnswerInput';

interface QuizViewProps {
  mode: QuizMode;
  forms: FormId[];
  onExit: () => void;
}

interface Feedback {
  wasCorrect: boolean;
  correct: ConjugatedForm;
  yourAnswer: string;
}

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

function buildChoices(question: Question): ConjugatedForm[] {
  const distractors = generateDistractors(verbs, question, 3);
  return shuffle([question.answer, ...distractors]);
}

export function QuizView({ mode, forms, onExit }: QuizViewProps) {
  const formPool = forms.length > 0 ? forms : QUIZ_FORMS;
  const [question, setQuestion] = useState<Question>(() => pickQuestion(verbs, formPool));
  const [choices, setChoices] = useState<ConjugatedForm[]>(() => buildChoices(question));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, attempts: 0 });

  const promptLabel = useMemo(() => FORM_LABELS[question.form], [question.form]);

  function nextQuestion() {
    const next = pickQuestion(verbs, formPool);
    setQuestion(next);
    setChoices(buildChoices(next));
    setFeedback(null);
    setSelected(null);
  }

  function submitAnswer(wasCorrect: boolean, yourAnswer: string) {
    recordAnswer(question.verb, question.form, wasCorrect);
    setScore((s) => ({ correct: s.correct + (wasCorrect ? 1 : 0), attempts: s.attempts + 1 }));
    setFeedback({ wasCorrect, correct: question.answer, yourAnswer });
  }

  function handleTypedSubmit(value: string) {
    submitAnswer(checkAnswer(value, question.answer), toHiraganaAnswer(value));
  }

  function handleChoiceSelect(kana: string) {
    setSelected(kana);
    const chosen = choices.find((c) => c.kana === kana);
    const display = chosen && chosen.kanji !== chosen.kana ? `${chosen.kanji} (${chosen.kana})` : kana;
    submitAnswer(kana === question.answer.kana, display);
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
      <div key={`${question.verb.id}:${question.form}`} className="anim-swap flex flex-col items-center gap-2 text-center">
        <p className="text-accent-text text-[13px] font-medium">{promptLabel}</p>
        <p className="text-fg text-4xl tracking-tight sm:text-5xl">
          {question.verb.kanji === question.verb.kana ? question.verb.kana : `${question.verb.kanji} (${question.verb.kana})`}
        </p>
        <p className="text-fg-muted text-[15px]">{question.verb.meaning}</p>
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
              Question: {promptLabel} of{' '}
              {question.verb.kanji === question.verb.kana
                ? question.verb.kana
                : `${question.verb.kanji} (${question.verb.kana})`}{' '}
              — {question.verb.meaning}
            </p>
            {!feedback.wasCorrect && (
              <p className="text-fg-muted mt-1.5 text-[13px]">You answered {feedback.yourAnswer}</p>
            )}
            <p className="text-fg mt-2 text-xl">
              Answer:{' '}
              {feedback.correct.kanji === feedback.correct.kana
                ? feedback.correct.kana
                : `${feedback.correct.kanji} (${feedback.correct.kana})`}
            </p>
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
