'use client';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Languages } from 'lucide-react';
import { LOCALES, LOCALE_COOKIE, LOCALE_NAMES, LOCALE_SHORT } from '@/i18n/locales';
import { cn } from '@/lib/utils';

/**
 * Picks the interface language. It's a cookie, so the choice holds across
 * visits and pages stay at the same URLs; the server re-renders in the new
 * language on refresh.
 */
export function LocaleSwitcher({
  id = 'locale-switcher',
  showLabel = false,
  compact = false,
  className,
}: {
  id?: string;
  /** Show the label above the control rather than only to screen readers. */
  showLabel?: boolean;
  /** Short labels and no icon, for the top bar between the phone and tablet layouts. */
  compact?: boolean;
  className?: string;
}) {
  const t = useTranslations('locale');
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const change = (next: string) => {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  };

  return (
    <div className={cn(showLabel ? 'flex flex-col gap-1.5' : 'flex items-center', className)}>
      <label htmlFor={id} className={showLabel ? 'text-sm font-semibold text-ink' : 'sr-only'}>
        {t('label')}
      </label>
      {showLabel && <p className="text-xs text-ink-2">{t('hint')}</p>}
      <div className="relative flex items-center">
        {!compact && (
          <Languages
            className="pointer-events-none absolute left-2.5 size-4 text-ink-2"
            aria-hidden
          />
        )}
        <select
          id={id}
          value={locale}
          aria-busy={pending || undefined}
          onChange={(e) => change(e.target.value)}
          className={cn(
            'h-11 pointer-fine:h-9 rounded-control border border-field bg-surface pr-2 text-sm font-semibold text-ink',
            compact ? 'pl-2' : 'pl-8'
          )}
        >
          {LOCALES.map((l) => (
            <option key={l} value={l} lang={l}>
              {compact ? LOCALE_SHORT[l] : LOCALE_NAMES[l]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
