'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/utils';

export interface OverflowItem {
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  onSelect?: () => void;
  href?: string;
  external?: boolean;
  tone?: 'danger';
}

/** "More actions" disclosure: a button that reveals a short list of actions. */
export function OverflowMenu({
  items,
  label = 'More actions',
  className,
}: {
  items: OverflowItem[];
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const itemClass = (tone?: 'danger') =>
    cn(
      'flex w-full min-h-11 pointer-fine:min-h-10 items-center gap-3 px-4 text-sm text-left hover:bg-sunken',
      tone === 'danger' && 'text-error'
    );

  return (
    <div ref={wrap} className={cn('relative', className)}>
      <IconButton
        ref={button}
        label={label}
        variant="outline"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreHorizontal className="size-5" aria-hidden />
      </IconButton>
      <ul
        id={id}
        hidden={!open}
        className="absolute right-0 top-full z-30 mt-2 w-56 rounded-control border border-rule bg-surface py-1 shadow-[0_8px_32px_rgba(0,0,0,0.12)] animate-fade"
      >
        {items.map(({ label: text, icon: Icon, onSelect, href, external, tone }) => (
          <li key={text}>
            {href ? (
              <a
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className={itemClass(tone)}
                onClick={() => setOpen(false)}
              >
                <Icon className="size-4 text-ink-2" aria-hidden />
                {text}
              </a>
            ) : (
              <button
                type="button"
                className={itemClass(tone)}
                onClick={() => {
                  setOpen(false);
                  onSelect?.();
                }}
              >
                <Icon
                  className={cn('size-4', tone === 'danger' ? 'text-error' : 'text-ink-2')}
                  aria-hidden
                />
                {text}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
