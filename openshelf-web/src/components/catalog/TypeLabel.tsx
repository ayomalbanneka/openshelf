import { cn } from '@/lib/utils';
import { typeMeta } from '@/lib/resource-meta';

/** Icon plus a text label in the type colour. Colour is never the only signal. */
export function TypeLabel({ type, className }: { type: string; className?: string }) {
  const meta = typeMeta(type);
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold',
        meta.text,
        className
      )}
    >
      <Icon className="size-4" aria-hidden />
      {meta.label}
    </span>
  );
}
