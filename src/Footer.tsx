import { useEffect, useState } from 'react';
import { incrementAndGetHits } from './hitCounter';

export function Footer() {
  const [hits, setHits] = useState<number | null>(null);

  useEffect(() => {
    incrementAndGetHits().then(setHits);
  }, []);

  return (
    <footer className="border-line-soft mt-auto flex items-center justify-between gap-3 border-t px-6 py-4 sm:px-8">
      <a
        href="https://github.com/Acollie"
        target="_blank"
        rel="noopener"
        aria-label="GitHub"
        title="GitHub"
        className="rounded-full"
      >
        <img
          src="https://github.com/Acollie.png"
          alt=""
          className="h-7 w-7 rounded-full opacity-70 transition-opacity hover:opacity-100"
        />
      </a>
      {hits !== null && (
        <span className="text-fg-subtle font-mono text-[12px] tabular-nums">{hits.toLocaleString()} visits</span>
      )}
    </footer>
  );
}
