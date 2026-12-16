import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Cover } from './Cover';
import { Highlighted } from './Highlighted';
import { CatalogLine } from './CatalogLine';
import { SaveButton } from './SaveButton';
import type { CatalogResource } from './types';

type Props =
  | {
      resource: CatalogResource;
      loading?: false;
      children?: React.ReactNode;
      className?: string;
      headingLevel?: 2 | 3;
    }
  | {
      loading: true;
      resource?: undefined;
      children?: undefined;
      className?: string;
      headingLevel?: 2 | 3;
    };

const COVER_W = 'w-16'; // 64 px

/**
 * One resource as a list row: 64 px cover, title, author, catalogue line, save.
 * The title is a real link whose hit area stretches over the whole row; Save
 * stays a separate control on top of it.
 */
export function ResourceRow(props: Props) {
  if (props.loading) {
    return (
      <div aria-hidden className={cn('flex gap-3 py-3', props.className)}>
        <div className={cn(COVER_W, 'shrink-0')}>
          <div className="aspect-[3/4] w-full rounded-cover bg-sunken animate-pulse" />
        </div>
        <div className="flex flex-1 flex-col gap-2 pt-1">
          <div className="h-4 w-4/5 rounded-[2px] bg-sunken animate-pulse" />
          <div className="h-3.5 w-2/5 rounded-[2px] bg-sunken animate-pulse" />
          <div className="h-3.5 w-3/5 rounded-[2px] bg-sunken animate-pulse" />
        </div>
      </div>
    );
  }

  const { resource: r, children, className, headingLevel = 3 } = props;
  const H = `h${headingLevel}` as const;
  const lang = r.language && r.language !== 'en' ? r.language : undefined;

  return (
    <article className={cn('group relative flex gap-3 py-3', className)}>
      <div className={cn(COVER_W, 'shrink-0')}>
        <Cover
          resource={r}
          sizes="64px"
          scale="sm"
          className="ring-1 ring-rule group-hover:ring-ink-2"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <H className="font-display text-lg font-semibold leading-snug line-clamp-2">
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
          <p lang={lang} className="text-sm text-ink-2 truncate">
            {r.author}
          </p>
        )}
        <CatalogLine resource={r} className="mt-1" />
        {children}
      </div>
      <SaveButton
        // Only what the button needs crosses to the client, not the whole resource.
        resource={{ id: r.id, slug: r.slug, title: r.title }}
        className="-mr-2 -mt-1 self-start"
      />
    </article>
  );
}
