import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

/*
 * The hero illustration: a few things from the library floating on the page,
 * each doing what it does (a page being read, a paper being marked, audio
 * playing, the language changing). Pure CSS, decorative, and it holds still
 * for reduced motion.
 */

const card =
  'absolute rounded-[10px] border border-rule bg-surface shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)]';

function drift(tilt: number, delay: number): CSSProperties {
  return { '--tilt': `${tilt}deg`, animationDelay: `${delay}s` } as CSSProperties;
}

export function HeroArt({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('relative h-[30rem] select-none', className)}>
      {/* A book cover, back left */}
      <div
        className="drift absolute left-[4%] top-[6%] h-56 w-40 overflow-hidden rounded-[3px] bg-type-book text-white shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)]"
        style={drift(-7, 0)}
      >
        <span className="absolute inset-y-0 left-0 w-2 bg-black/20" />
        <p className="px-5 pt-6 font-display text-xl font-semibold leading-tight">
          A Short History of Ceylon Tea
        </p>
        <p className="absolute bottom-5 left-5 font-mono text-[10px] uppercase tracking-wider opacity-80">
          Book · EN · 312 pp
        </p>
      </div>

      {/* The page being read, centre */}
      <div
        className={cn(card, 'drift left-[26%] top-[2%] h-[19rem] w-60 p-5')}
        style={drift(2, 1.2)}
      >
        <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-wider text-ink-2">
          <span>Chapter 4</span>
          <span>p. 48</span>
        </div>
        <div className="mt-4 h-3 w-3/4 rounded-full bg-ink/80" />
        <div className="relative mt-5 flex flex-col gap-[0.875rem]">
          <span className="read-line absolute -left-1 top-[-0.2rem] h-4 w-[calc(100%+0.5rem)] origin-left rounded-[3px] bg-highlight/70" />
          {[100, 92, 97, 84, 95, 70, 90, 60].map((w, i) => (
            <span
              key={i}
              className="relative h-1.5 rounded-full bg-rule"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
        <div className="absolute bottom-5 left-5 right-5">
          <div className="h-1 rounded-full bg-sunken">
            <div className="sc-read h-full rounded-full bg-ink" />
          </div>
        </div>
      </div>

      {/* An exam paper being marked, front left */}
      <div className={cn(card, 'drift bottom-[6%] left-0 w-56 p-4')} style={drift(-3, 0.6)}>
        <p className="font-mono text-[10px] uppercase tracking-wider text-type-exam">
          Exam · A/L · 2023
        </p>
        <p className="mt-1 font-display text-lg font-semibold leading-tight">
          Combined Maths, Paper I
        </p>
        <div className="mt-3 flex items-center gap-2 text-xs text-ink-2">
          <svg viewBox="0 0 24 24" className="size-6 shrink-0">
            <circle
              cx="12"
              cy="12"
              r="10.5"
              fill="none"
              stroke="var(--status-success)"
              strokeWidth="2"
            />
            <path
              className="draw"
              d="M7 12.5l3.2 3.2L17 9"
              fill="none"
              stroke="var(--status-success)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Mark scheme included
        </div>
      </div>

      {/* Audio, front right */}
      <div
        className="drift absolute bottom-[12%] right-[2%] w-52 rounded-[10px] bg-ink p-4 text-paper shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)]"
        style={drift(4, 2)}
      >
        <p className="font-mono text-[10px] uppercase tracking-wider opacity-70">Audio · SI</p>
        <p className="mt-1 text-sm font-semibold">Spoken Sinhala for Beginners</p>
        <div className="mt-3 flex h-8 items-end gap-1">
          {[0, 0.3, 0.15, 0.45, 0.05, 0.35, 0.2, 0.5, 0.1, 0.4, 0.25, 0.55].map((d, i) => (
            <span
              key={i}
              className="eq-bar w-1.5 rounded-full bg-highlight"
              style={{ height: '100%', animationDelay: `${d}s` }}
            />
          ))}
        </div>
        <p className="mt-2 font-mono text-[10px] tabular opacity-70">12:40 / 45:00</p>
      </div>

      {/* Language chip, top right */}
      <div
        className={cn(
          card,
          'drift right-[4%] top-[10%] rounded-full px-4 py-2 text-sm font-semibold'
        )}
        style={drift(0, 0.9)}
      >
        <span className="cycle min-w-[5.5rem] text-center">
          <span>English</span>
          <span className="font-[family-name:var(--font-sinhala)]">සිංහල</span>
          <span className="font-[family-name:var(--font-tamil)]">தமிழ்</span>
        </span>
      </div>

      {/* Highlighter scribble */}
      <svg
        viewBox="0 0 120 40"
        className="absolute right-[18%] top-[44%] w-28 text-highlight"
        fill="none"
      >
        <path
          className="draw"
          d="M4 30 C 30 6, 50 36, 72 16 S 108 10, 116 22"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          style={{ '--len': 160, animationDuration: '6s' } as CSSProperties}
        />
      </svg>
    </div>
  );
}
