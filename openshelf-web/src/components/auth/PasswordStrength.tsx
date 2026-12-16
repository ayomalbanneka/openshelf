'use client';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/Spinner';

interface PasswordStrengthProps {
  password: string;
  /** true if found in the breach database; undefined while unknown. */
  pwned?: boolean;
  checking?: boolean;
  id?: string;
}

const LEVELS = [
  { label: '', bar: 'bg-rule' },
  { label: 'Weak', bar: 'bg-error' },
  { label: 'Fair', bar: 'bg-warning' },
  { label: 'Good', bar: 'bg-type-book' },
  { label: 'Strong', bar: 'bg-success' },
] as const;

function analyse(password: string) {
  const checks = [
    { hint: 'at least 8 characters', ok: password.length >= 8 },
    { hint: '12 or more characters', ok: password.length >= 12 },
    { hint: 'upper and lower case', ok: /[A-Z]/.test(password) && /[a-z]/.test(password) },
    { hint: 'a number', ok: /\d/.test(password) },
    { hint: 'a symbol', ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = Math.min(4, checks.filter((c) => c.ok).length) as 0 | 1 | 2 | 3 | 4;
  return { score, missing: checks.filter((c) => !c.ok).map((c) => c.hint) };
}

/**
 * Strength and the breach check, inline under the field. The strength is a
 * four-step bar plus a word; the hint names only what's missing, so a strong
 * password gets a short line, not a checklist. The breach result is announced.
 */
export function PasswordStrength({ password, pwned, checking, id }: PasswordStrengthProps) {
  const { score, missing } = useMemo(() => analyse(password), [password]);
  if (!password) return null;
  const level = LEVELS[score];

  return (
    <div id={id} className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <div className="grid flex-1 grid-cols-4 gap-1" aria-hidden>
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={cn(
                'h-1 rounded-full transition-colors duration-150',
                i <= score ? level.bar : 'bg-rule'
              )}
            />
          ))}
        </div>
        <span className="w-14 text-right text-xs font-semibold text-ink">{level.label}</span>
      </div>
      {missing.length > 0 && score < 4 && (
        <p className="text-xs text-ink-2">Stronger with {missing.slice(0, 2).join(' and ')}.</p>
      )}
      <p aria-live="polite" className="text-xs">
        {checking && (
          <span className="inline-flex items-center gap-1.5 text-ink-2">
            <Spinner className="size-3" /> Checking known data breaches…
          </span>
        )}
        {!checking && pwned === true && (
          <span className="font-semibold text-error">
            This password has appeared in a data breach. Choose a different one.
          </span>
        )}
        {!checking && pwned === false && (
          <span className="text-success">Not found in any known data breach.</span>
        )}
      </p>
    </div>
  );
}
