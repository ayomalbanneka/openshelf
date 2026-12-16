'use client';
import { useEffect, useState, type RefObject } from 'react';
import { cn } from '@/lib/utils';
import { SaveButton } from '@/components/catalog/SaveButton';
import type { Resource } from '@/types';
import { PrimaryButton } from './PrimaryButton';
import type { PrimaryAction } from './useResourceActions';

/**
 * Phones only: once the header's actions scroll out of view, keep the primary
 * action and Save in reach, just above the tab bar.
 */
export function StickyActionBar({
  resource,
  action,
  onActivate,
  watch,
}: {
  resource: Resource;
  action: PrimaryAction;
  onActivate: () => void;
  watch: RefObject<HTMLElement | null>;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = watch.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      // Only show once the actions have scrolled up and away, not before reaching them.
      setShow(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);

  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={cn(
        'fixed inset-x-0 z-30 border-t border-rule bg-paper px-4 py-2 sm:hidden',
        'bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom))]',
        'transition-[transform,opacity] duration-200 ease-[var(--ease-in-ui)]',
        show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0'
      )}
    >
      <div className="flex items-center gap-2">
        <PrimaryButton action={action} onActivate={onActivate} className="flex-1" />
        <SaveButton resource={resource} className="border border-field" />
      </div>
    </div>
  );
}
