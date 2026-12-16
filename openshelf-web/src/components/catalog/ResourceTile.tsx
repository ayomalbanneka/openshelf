import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Cover } from './Cover';
import { CatalogLine } from './CatalogLine';
import { SaveButton } from './SaveButton';
import type { CatalogResource } from './types';

type Props =
  | {
      resource: CatalogResource;
      loading?: false;
      priority?: boolean;
      className?: string;
      headingLevel?: 2 | 3;
    }
  | {
      loading: true;
      resource?: undefined;
      priority?: undefined;
      className?: string;
      headingLevel?: 2 | 3;
    };

// Covers render at roughly 160–240 px in the grids that use tiles.
const SIZES = '(min-width: 1440px) 220px, (min-width: 1024px) 200px, (min-width: 640px) 30vw, 45vw';

/** One resource in a grid. Square-ish cover, border darkens on hover; nothing lifts. */
export function ResourceTile(props: Props) {
  if (props.loading) {
    return (
      <div aria-hidden className={cn('flex flex-col gap-2', props.className)}>
        <div className="aspect-[3/4] w-full rounded-cover bg-sunken animate-pulse" />
        <div className="h-4 w-4/5 rounded-[2px] bg-sunken animate-pulse" />
        <div className="h-3.5 w-1/2 rounded-[2px] bg-sunken animate-pulse" />
        <div className="h-3.5 w-3/4 rounded-[2px] bg-sunken animate-pulse" />
      </div>
    );
  }

  const { resource: r, priority, className, headingLevel = 3 } = props;
  const H = `h${headingLevel}` as const;
  const lang = r.language && r.language !== 'en' ? r.language : undefined;

  return (
    <article className={cn('group relative flex flex-col gap-2', className)}>
      <Cover
        resource={r}
        sizes={SIZES}
        priority={priority}
        className="ring-1 ring-rule group-hover:ring-ink-2"
      />
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <H className="font-display text-base font-semibold leading-snug line-clamp-2">
            <Link
              href={`/resources/${r.slug}`}
              prefetch={false}
              lang={lang}
              className="stretched-link decoration-1 underline-offset-3 group-hover:underline"
            >
              {r.title}
            </Link>
          </H>
          {r.author && (
            <p lang={lang} className="mt-0.5 text-xs text-ink-2 truncate">
              {r.author}
            </p>
          )}
        </div>
        <SaveButton
          // Only what the button needs crosses to the client, not the whole resource.
          resource={{ id: r.id, slug: r.slug, title: r.title }}
          className="-mr-2.5 -mt-2"
        />
      </div>
      <CatalogLine resource={r} size={false} className="-mt-1 truncate" />
    </article>
  );
}
