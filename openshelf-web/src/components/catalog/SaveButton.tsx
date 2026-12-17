'use client';

import { useTranslations } from 'next-intl';
import { Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBookmark } from '@/hooks/useBookmark';

interface SaveButtonProps {
  resource: { id: string; slug: string; title: string };
  /** icon: 44 px square for rows and tiles. labelled: icon and "Save"/"Saved". */
  variant?: 'icon' | 'labelled';
  className?: string;
}

/**
 * Always visible, 44 px, a toggle button (aria-pressed). Saving drops a ribbon
 * in from the top, which confirms it without a toast.
 */
export function SaveButton({ resource, variant = 'icon', className }: SaveButtonProps) {
  const t = useTranslations('resource');
  const { saved, pending, toggle } = useBookmark(resource);

  const icon = (
    <span className="relative inline-flex size-5 items-center justify-center">
      <Bookmark className={cn('size-5', saved && 'opacity-0')} aria-hidden strokeWidth={1.75} />
      {saved && (
        <Bookmark
          key="ribbon"
          className="absolute inset-0 size-5 fill-current animate-ribbon"
          aria-hidden
          strokeWidth={1.75}
        />
      )}
    </span>
  );

  if (variant === 'labelled') {
    return (
      <button
        type="button"
        aria-pressed={saved}
        disabled={pending}
        onClick={toggle}
        className={cn(
          'inline-flex min-h-11 items-center justify-center gap-2 rounded-control border px-4 text-sm font-semibold',
          'transition-colors duration-100 disabled:opacity-60',
          saved
            ? 'border-ink bg-sunken text-ink'
            : 'border-field bg-surface text-ink hover:border-ink',
          className
        )}
      >
        {icon}
        {saved ? t('saved') : t('save')}
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={t('saveTitle', { title: resource.title })}
      title={saved ? t('saved') : t('save')}
      disabled={pending}
      onClick={toggle}
      className={cn(
        'relative z-10 inline-flex size-11 shrink-0 items-center justify-center rounded-control text-ink',
        'transition-colors duration-100 hover:bg-sunken disabled:opacity-60',
        className
      )}
    >
      {icon}
    </button>
  );
}
