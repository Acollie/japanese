import { useState } from 'react';
import { FORM_LABELS } from '../conjugation/types';
import { getStats, resetProgress } from './progressStore';

interface StatsViewProps {
  onExit: () => void;
}

const VERB_TYPE_LABELS: Record<string, string> = {
  ichidan: 'Ichidan (ru-verb)',
  godan: 'Godan (u-verb)',
  irregular: 'Irregular',
};

const HEAD = 'text-fg-subtle pb-2 text-left text-[12px] font-medium';
const CELL = 'text-fg py-3 pr-3 align-middle text-[13px]';

export function StatsView({ onExit }: StatsViewProps) {
  const [stats, setStats] = useState(() => getStats());

  function handleReset() {
    resetProgress();
    setStats(getStats());
  }

  return (
    <div className="flex flex-col gap-6 px-6 pt-6 pb-12 sm:px-8">
      <div className="flex flex-col gap-5">
        <button
          type="button"
          className="text-fg-muted hover:text-fg w-fit cursor-pointer text-[14px] transition-colors"
          onClick={onExit}
        >
          ← Home
        </button>
        <h2 className="text-fg text-2xl font-semibold tracking-tight">Your progress</h2>
      </div>

      {stats.length === 0 ? (
        <div className="border-line-soft bg-canvas rounded-panel flex flex-col gap-1.5 px-6 py-10 text-center">
          <p className="text-fg text-[15px] font-medium">Nothing tracked yet</p>
          <p className="text-fg-muted text-[13px]">Take a quiz and your accuracy per form shows up here.</p>
        </div>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-line border-b">
              <th className={HEAD}>Verb type</th>
              <th className={HEAD}>Form</th>
              <th className={`${HEAD} w-28`}>Accuracy</th>
              <th className={`${HEAD} w-20`}>Attempts</th>
            </tr>
          </thead>
          <tbody className="divide-line-soft divide-y">
            {stats.map((s) => (
              <tr key={`${s.verbType}:${s.form}`}>
                <td className={CELL}>{VERB_TYPE_LABELS[s.verbType]}</td>
                <td className={CELL}>{FORM_LABELS[s.form]}</td>
                <td className={CELL}>
                  <span className="font-mono tabular-nums">{Math.round(s.accuracy * 100)}%</span>
                  <span className="bg-line-soft mt-1.5 block h-[3px] w-16 overflow-hidden rounded-full">
                    <span
                      className="bg-accent block h-full rounded-full"
                      style={{ width: `${Math.round(s.accuracy * 100)}%` }}
                    />
                  </span>
                </td>
                <td className={`${CELL} font-mono tabular-nums`}>
                  {s.correct} / {s.attempts}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {stats.length > 0 && (
        <button
          type="button"
          className="border-line text-fg-muted rounded-control hover:border-wrong-line hover:text-wrong w-fit cursor-pointer border px-5 py-2.5 text-[13px] transition-colors active:translate-y-px"
          onClick={handleReset}
        >
          Reset progress
        </button>
      )}
    </div>
  );
}
