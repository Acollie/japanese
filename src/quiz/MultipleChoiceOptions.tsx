import type { ConjugatedForm } from '../conjugation/types';

interface MultipleChoiceOptionsProps {
  options: ConjugatedForm[];
  disabled: boolean;
  selected: string | null;
  correctKana: string;
  onSelect: (kana: string) => void;
}

const BASE =
  'rounded-control border px-3 py-3.5 text-[17px] transition-colors active:translate-y-px disabled:cursor-default disabled:active:translate-y-0';
const NEUTRAL = 'border-line bg-surface text-fg hover:border-accent-line hover:bg-surface-2 cursor-pointer';
const CORRECT = 'border-correct-line bg-correct-soft text-fg';
const INCORRECT = 'border-wrong-line bg-wrong-soft text-fg';
/** Unpicked options once the answer is in: present but no longer competing for attention. */
const SETTLED = 'border-line-soft bg-surface text-fg-subtle';

export function MultipleChoiceOptions({ options, disabled, selected, correctKana, onSelect }: MultipleChoiceOptionsProps) {
  return (
    <div className="grid w-full grid-cols-2 gap-2.5">
      {options.map((option) => {
        let variant = NEUTRAL;
        if (selected) {
          if (option.kana === correctKana) variant = CORRECT;
          else if (option.kana === selected) variant = INCORRECT;
          else variant = SETTLED;
        }
        return (
          <button
            key={option.kana}
            type="button"
            className={`${BASE} ${variant}`}
            disabled={disabled}
            onClick={() => onSelect(option.kana)}
          >
            {option.kanji === option.kana ? option.kana : `${option.kanji} (${option.kana})`}
          </button>
        );
      })}
    </div>
  );
}
