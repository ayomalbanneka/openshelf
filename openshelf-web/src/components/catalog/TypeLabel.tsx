import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import type { ResourceType } from '@/types';
import { typeMeta } from '@/lib/resource-meta';

/** Icon plus a text label in the type colour. Colour is never the only signal. */
export function TypeLabel({ type, className }: { type: string; className?: string }) {
  const t = useTranslations('types');
  const meta = typeMeta(type);
  const known = type in { BOOK: 1, COURSE: 1, EXAM_PAPER: 1, DOCUMENT: 1, AUDIO: 1 };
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
      {known ? t(`${type as ResourceType}.label`) : meta.label}
    </span>
  );
}
