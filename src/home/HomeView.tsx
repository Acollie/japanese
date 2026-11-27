import { FORM_GRID_INFO, FORM_SHORT_LABELS, QUIZ_FORMS } from '../conjugation/types';
import type { FormId } from '../conjugation/types';
import { objectCounters } from '../data/counters';
import { MIN_COUNTERS } from '../counters/QuestionGenerator';
import type { CounterEntry } from '../counters/types';
import { countableCounters } from '../counting/QuestionGenerator';

export type QuizMode = 'typed' | 'multiple-choice';
export type Domain = 'verbs' | 'counters' | 'counting';

const DOMAIN_LABELS: Record<Domain, string> = {
  verbs: 'Verbs',
  counters: 'Counters',
  counting: 'Counting',
};

const DOMAIN_HEADINGS: Record<Domain, { title: string; blurb: string }> = {
  verbs: { title: '日本語動詞練習', blurb: 'N5/N4 verb conjugation practice.' },
  counters: { title: '助数詞練習', blurb: 'Learn which counter word goes with which object.' },
  counting: { title: '数え方練習', blurb: 'Say the number and counter together: 一匹 いっぴき, 三匹 さんびき.' },
};

/** Segmented-control styling, shared by the domain and mode switchers. */
const SEGMENT_TRACK = 'bg-canvas border-line rounded-control grid gap-1 border p-1';
const SEGMENT_BASE =
  'rounded-inner px-3 py-2.5 text-[15px] transition-colors active:translate-y-px cursor-pointer';
const SEGMENT_ON = 'bg-accent text-accent-fg';
const SEGMENT_OFF = 'text-fg-muted hover:bg-surface hover:text-fg';

/** Selectable tile in the forms / counters grids. */
const TILE_BASE =
  'rounded-control flex cursor-pointer flex-col items-center gap-0.5 border px-2 py-3 text-center transition-colors active:translate-y-px';
const TILE_ON = 'border-accent-line bg-accent-soft';
const TILE_OFF = 'border-line bg-surface hover:border-accent-line hover:bg-surface-2';

const SECTION_LABEL = 'text-fg text-[13px] font-medium';
const LINK_BUTTON = 'text-accent-text cursor-pointer text-[13px] hover:underline';

interface HomeViewProps {
  domain: Domain;
  onDomainChange: (domain: Domain) => void;
  mode: QuizMode;
  onModeChange: (mode: QuizMode) => void;
  selectedForms: FormId[];
  onToggleForm: (form: FormId) => void;
  onToggleAllForms: () => void;
  selectedCounterIds: string[];
  onToggleCounter: (id: string) => void;
  onToggleAllCounters: () => void;
  selectedCountingIds: string[];
  onToggleCounting: (id: string) => void;
  onToggleAllCounting: () => void;
  onStart: () => void;
  onViewStats: () => void;
}

interface CounterGridProps {
  pool: CounterEntry[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  cannotStart: boolean;
}

/** Shared by the Counters and Counting domains, same shape, different pool. */
function CounterGrid({ pool, selectedIds, onToggle, onToggleAll, cannotStart }: CounterGridProps) {
  const allSelected = selectedIds.length === pool.length;

  return (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex items-baseline justify-between">
        <span className={SECTION_LABEL}>Counters to practice</span>
        <button type="button" className={LINK_BUTTON} onClick={onToggleAll}>
          {allSelected ? 'Unselect all' : 'Select all'}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Counters to practice">
        {pool.map((counter) => {
          const active = selectedIds.includes(counter.id);
          return (
            <button
              key={counter.id}
              type="button"
              className={`${TILE_BASE} ${active ? TILE_ON : TILE_OFF}`}
              aria-pressed={active}
              onClick={() => onToggle(counter.id)}
            >
              <span className={`text-[15px] font-medium ${active ? 'text-accent-text' : 'text-fg'}`}>
                {counter.kanji} ({counter.kana})
              </span>
              <span className="text-fg-muted text-[11px] leading-tight">{counter.usage}</span>
            </button>
          );
        })}
      </div>
      {cannotStart && (
        <p className="text-fg-muted text-[13px]">Select at least {MIN_COUNTERS} counters to start.</p>
      )}
    </div>
  );
}

export function HomeView({
  domain,
  onDomainChange,
  mode,
  onModeChange,
  selectedForms,
  onToggleForm,
  onToggleAllForms,
  selectedCounterIds,
  onToggleCounter,
  onToggleAllCounters,
  selectedCountingIds,
  onToggleCounting,
  onToggleAllCounting,
  onStart,
  onViewStats,
}: HomeViewProps) {
  const allFormsSelected = selectedForms.length === QUIZ_FORMS.length;
  // Verbs need one form; both counter domains need two, since a one-counter quiz
  // has no wrong answer left to offer.
  const cannotStart =
    domain === 'verbs'
      ? selectedForms.length === 0
      : (domain === 'counters' ? selectedCounterIds : selectedCountingIds).length < MIN_COUNTERS;

  return (
    <div className="flex flex-col gap-7 px-6 pt-10 pb-12 sm:px-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-fg text-3xl font-semibold tracking-tight sm:text-4xl">
          {DOMAIN_HEADINGS[domain].title}
        </h1>
        <p className="text-fg-muted max-w-[52ch] text-[15px] leading-relaxed">{DOMAIN_HEADINGS[domain].blurb}</p>
      </header>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className={SECTION_LABEL} id="domain-label">
            Practice
          </span>
          <div className={`${SEGMENT_TRACK} grid-cols-3`} role="radiogroup" aria-labelledby="domain-label">
            {(Object.keys(DOMAIN_LABELS) as Domain[]).map((d) => (
              <button
                key={d}
                type="button"
                className={`${SEGMENT_BASE} ${domain === d ? SEGMENT_ON : SEGMENT_OFF}`}
                role="radio"
                aria-checked={domain === d}
                onClick={() => onDomainChange(d)}
              >
                {DOMAIN_LABELS[d]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className={SECTION_LABEL} id="mode-label">
            Answer mode
          </span>
          <div className={`${SEGMENT_TRACK} grid-cols-2`} role="radiogroup" aria-labelledby="mode-label">
            <button
              type="button"
              className={`${SEGMENT_BASE} ${mode === 'typed' ? SEGMENT_ON : SEGMENT_OFF}`}
              role="radio"
              aria-checked={mode === 'typed'}
              onClick={() => onModeChange('typed')}
            >
              Type the answer
            </button>
            <button
              type="button"
              className={`${SEGMENT_BASE} ${mode === 'multiple-choice' ? SEGMENT_ON : SEGMENT_OFF}`}
              role="radio"
              aria-checked={mode === 'multiple-choice'}
              onClick={() => onModeChange('multiple-choice')}
            >
              Multiple choice
            </button>
          </div>
        </div>
      </div>

      {domain === 'verbs' ? (
        <div className="flex w-full flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <span className={SECTION_LABEL}>Forms to practice</span>
            <button type="button" className={LINK_BUTTON} onClick={onToggleAllForms}>
              {allFormsSelected ? 'Unselect all' : 'Select all'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Forms to practice">
            {QUIZ_FORMS.map((form) => {
              const active = selectedForms.includes(form);
              return (
                <button
                  key={form}
                  type="button"
                  className={`${TILE_BASE} ${active ? TILE_ON : TILE_OFF}`}
                  aria-pressed={active}
                  onClick={() => onToggleForm(form)}
                >
                  <span className="text-fg-muted text-[11px] font-medium">{FORM_SHORT_LABELS[form]}</span>
                  <span className={`text-[15px] font-medium ${active ? 'text-accent-text' : 'text-fg'}`}>
                    {FORM_GRID_INFO[form].ending}
                  </span>
                  <span className="text-fg-muted text-[11px] leading-tight">{FORM_GRID_INFO[form].gloss}</span>
                </button>
              );
            })}
          </div>
          {cannotStart && <p className="text-fg-muted text-[13px]">Select at least one form to start.</p>}
        </div>
      ) : domain === 'counters' ? (
        <CounterGrid
          pool={objectCounters}
          selectedIds={selectedCounterIds}
          onToggle={onToggleCounter}
          onToggleAll={onToggleAllCounters}
          cannotStart={cannotStart}
        />
      ) : (
        <CounterGrid
          pool={countableCounters}
          selectedIds={selectedCountingIds}
          onToggle={onToggleCounting}
          onToggleAll={onToggleAllCounting}
          cannotStart={cannotStart}
        />
      )}

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          className="bg-accent text-accent-fg rounded-control disabled:bg-line disabled:text-fg-subtle w-full cursor-pointer px-6 py-3.5 text-[15px] font-medium transition-colors active:translate-y-px disabled:cursor-not-allowed disabled:active:translate-y-0"
          onClick={onStart}
          disabled={cannotStart}
        >
          Start quiz
        </button>
        <button
          type="button"
          className="border-line text-fg-muted rounded-control hover:bg-canvas hover:text-fg w-full cursor-pointer border px-6 py-3 text-[14px] transition-colors active:translate-y-px"
          onClick={onViewStats}
        >
          View progress
        </button>
      </div>
    </div>
  );
}
