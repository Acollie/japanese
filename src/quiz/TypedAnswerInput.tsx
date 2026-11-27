import { useState } from 'react';

interface TypedAnswerInputProps {
  disabled: boolean;
  onSubmit: (value: string) => void;
}

export function TypedAnswerInput({ disabled, onSubmit }: TypedAnswerInputProps) {
  const [value, setValue] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim() || disabled) return;
    onSubmit(value);
    setValue('');
  }

  return (
    <form className="flex w-full gap-2" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="answer">
        Your answer
      </label>
      <input
        id="answer"
        className="border-line bg-surface text-fg rounded-control placeholder:text-fg-subtle focus:border-accent-line min-w-0 flex-1 border px-3.5 py-3 text-lg transition-colors disabled:opacity-60"
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Romaji or kana"
        disabled={disabled}
        autoFocus
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <button
        type="submit"
        className="bg-accent text-accent-fg rounded-control disabled:bg-line disabled:text-fg-subtle shrink-0 cursor-pointer px-5 py-3 text-[15px] font-medium transition-colors active:translate-y-px disabled:cursor-not-allowed disabled:active:translate-y-0"
        disabled={disabled || !value.trim()}
      >
        Check
      </button>
    </form>
  );
}
