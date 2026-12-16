import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Cover } from './Cover';
import { Highlighted } from './Highlighted';
import { CatalogLine } from './CatalogLine';
import { SaveButton } from './SaveButton';
import type { CatalogResource } from './types';

type Props =
  | { resource: CatalogResource; loading?: false; priority?: boolean; headingLevel?: 2 | 3 }
  | { loading: true; resource?: undefined; priority?: undefined; headingLevel?: undefined };

/*
 * Below 640 px: a row (64 px cover | text | save). From 640 px: a tile, with the
 * cover across the top and text and save underneath. One grid, so the markup is
 * rendered once instead of a hidden row and a hidden tile.
 */
const ITEM =
  'grid grid-cols-[4rem_minmax(0,1fr)_auto] gap-x-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-1 sm:gap-y-2 sm:py-0';
const COVER = 'sm:col-span-2';
const SIZES = '(min-width: 1440px) 220px, (min-width: 1024px) 200px, (min-width: 640px) 30vw, 64px';

/** A resource that is a list row on phones and a grid tile on anything wider. */
export function ResourceItem(props: Props) {
  if (props.loading) {
    return (
      <div aria-hidden className={ITEM}>
        <div className={cn(COVER, 'aspect-[3/4] w-full rounded-cover bg-sunken animate-pulse')} />
        <div className="flex flex-col gap-2 pt-1 sm:pt-0">
          <div className="h-4 w-4/5 rounded-[2px] bg-sunken animate-pulse" />
          <div className="h-3.5 w-2/5 rounded-[2px] bg-sunken animate-pulse" />
          <div className="h-3.5 w-3/5 rounded-[2px] bg-sunken animate-pulse" />
        </div>
      </div>
    );
  }

  const { resource: r, priority, headingLevel = 3 } = props;
  const H = `h${headingLevel}` as const;
  const lang = r.language && r.language !== 'en' ? r.language : undefined;

  return (
    <article className={cn('group relative', ITEM)}>
      <Cover
        resource={r}
        sizes={SIZES}
        scale="auto"
        priority={priority}
        className={cn(COVER, 'ring-1 ring-rule group-hover:ring-ink-2')}
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        <H className="font-display text-lg sm:text-base font-semibold leading-snug line-clamp-2">
          <Link
            href={`/resources/${r.slug}`}
            prefetch={false}
            lang={lang}
            className="stretched-link decoration-1 underline-offset-3 group-hover:underline"
          >
            {r.highlightedTitle ? <Highlighted text={r.highlightedTitle} /> : r.title}
          </Link>
        </H>
        {r.author && (
          <p lang={lang} className="text-sm sm:text-xs text-ink-2 truncate">
            {r.author}
          </p>
        )}
        <CatalogLine resource={r} className="mt-1 sm:mt-0.5 sm:truncate" />
      </div>
      <SaveButton
        // Only what the button needs crosses to the client, not the whole resource.
        resource={{ id: r.id, slug: r.slug, title: r.title }}
        className="-mr-2 -mt-1 sm:-mr-2.5 sm:-mt-2 self-start"
      />
    </article>
  );
}
