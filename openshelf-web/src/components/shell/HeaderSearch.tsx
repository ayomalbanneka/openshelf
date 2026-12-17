'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

export interface HeaderSearchHandle {
  focus: () => void;
}

interface Props {
  className?: string;
  /** Unique id for the input; needed when more than one search field is on the page. */
  id?: string;
  /** Names the search landmark; each one on a page needs its own name. */
  landmarkLabel?: string;
  autoFocus?: boolean;
  /** Show the "/" shortcut hint (desktop only). */
  showShortcut?: boolean;
  onSubmitted?: () => void;
  onEscape?: () => void;
}

/**
 * The site search field. A plain GET form to /search, so it works before
 * JavaScript loads; once hydrated it navigates client-side.
 */
export const HeaderSearch = forwardRef<HeaderSearchHandle, Props>(function HeaderSearch(
  { className, id = 'site-search', landmarkLabel, autoFocus, showShortcut, onSubmitted, onEscape },
  ref
) {
  const t = useTranslations('nav');
  const router = useRouter();
  const params = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(params.get('q') ?? '');

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }), []);

  // Keep the field in sync when the query changes through navigation.
  const q = params.get('q') ?? '';
  const [lastQ, setLastQ] = useState(q);
  if (q !== lastQ) {
    setLastQ(q);
    setValue(q);
  }

  // Press / anywhere (outside a text field) to jump to search.
  useEffect(() => {
    if (!showShortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable="true"]')) return;
      e.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showShortcut]);

  return (
    <form
      role="search"
      aria-label={landmarkLabel ?? t('siteSearch')}
      action="/search"
      onSubmit={(e) => {
        e.preventDefault();
        const term = value.trim();
        router.push(term ? `/search?q=${encodeURIComponent(term)}` : '/search');
        inputRef.current?.blur();
        onSubmitted?.();
      }}
      className={cn(
        'group flex h-10 items-center gap-2 rounded-control border border-field bg-surface px-3',
        'focus-within:border-ink focus-within:shadow-[0_0_0_3px_var(--highlight)]',
        className
      )}
    >
      <Search className="size-4 shrink-0 text-ink-2" aria-hidden />
      <label className="sr-only" htmlFor={id}>
        {t('searchLabel')}
      </label>
      <input
        ref={inputRef}
        id={id}
        autoFocus={autoFocus}
        name="q"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            inputRef.current?.blur();
            onEscape?.();
          }
        }}
        placeholder={t('searchPlaceholder')}
        className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-2 outline-none focus-visible:shadow-none focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {showShortcut && !value && (
        <kbd
          aria-hidden
          className="hidden lg:inline-flex h-6 min-w-6 items-center justify-center rounded-[4px] border border-rule bg-sunken px-1.5 font-mono text-micro text-ink-2 group-focus-within:hidden"
        >
          /
        </kbd>
      )}
    </form>
  );
});
