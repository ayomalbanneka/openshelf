import { cn } from '@/lib/utils';

/**
 * A person: their photo if they have one, otherwise their initial on ink.
 * Decorative (aria-hidden): the name is always next to it in text.
 * Plain <img>: avatars are tiny and can come from Google or GitHub.
 */
export function Avatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | null;
  className?: string;
}) {
  const base = cn(
    'inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink text-paper font-display text-base font-semibold',
    className
  );
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" aria-hidden className={cn(base, 'object-cover')} />;
  }
  return (
    <span aria-hidden className={base}>
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}
