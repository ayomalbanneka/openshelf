import { cn } from '@/lib/utils';

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-paper font-display text-base font-semibold',
        className
      )}
    >
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}
