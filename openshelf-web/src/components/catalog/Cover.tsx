import Image from 'next/image';
import { cn } from '@/lib/utils';
import { catalogParts, isOptimisableImage, typeMeta } from '@/lib/resource-meta';

interface CoverProps {
  resource: {
    title: string;
    type: string;
    language?: string;
    thumbnailUrl?: string | null;
    author?: string | null;
    publicationYear?: number | null;
    examPaper?: { year?: number; grade?: string | null } | null;
  };
  /** The rendered width, for next/image's sizes attribute. */
  sizes: string;
  /** Above-the-fold covers (the resource page) load eagerly. */
  priority?: boolean;
  /** Typographic covers scale their title to the cover size. */
  scale?: 'sm' | 'md' | 'lg';
  className?: string;
}

const TITLE_SIZE: Record<'md' | 'lg', string> = {
  md: 'text-base leading-[1.15] line-clamp-5',
  lg: 'text-2xl leading-[1.1] line-clamp-6',
};

/**
 * A resource cover: the real thumbnail if there is one, otherwise a generated
 * typographic cover in the type colour. Either way a 4 px spine in the type
 * colour runs down the left edge. Covers are decorative (alt=""): the title is
 * always next to them in text.
 */
export function Cover({ resource, sizes, priority, scale = 'md', className }: CoverProps) {
  const meta = typeMeta(resource.type);
  const Icon = meta.icon;
  const src = resource.thumbnailUrl || null;
  const lang = resource.language && resource.language !== 'en' ? resource.language : undefined;

  return (
    <div
      className={cn(
        'relative aspect-[3/4] w-full overflow-hidden rounded-cover bg-sunken',
        !src && meta.bg,
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={!isOptimisableImage(src)}
          className="object-cover"
        />
      ) : (
        <div aria-hidden className="absolute inset-0 flex flex-col justify-between p-[9%] pl-[14%] text-paper">
          {scale === 'sm' ? (
            // Too small for a legible title: the type icon stands in for it.
            <Icon className="mt-auto size-5 opacity-90" strokeWidth={1.75} />
          ) : (
            <p lang={lang} className={cn('font-display font-semibold [overflow-wrap:anywhere] hyphens-auto', TITLE_SIZE[scale as 'md' | 'lg'])}>
              {resource.title}
            </p>
          )}
          {scale !== 'sm' && (
            <div className="border-t border-paper/40 pt-[6%]">
              {resource.author && (
                <p className={cn('font-display italic truncate opacity-90', scale === 'lg' ? 'text-base' : 'text-xs')}>
                  {resource.author}
                </p>
              )}
              <p
                className={cn(
                  'font-mono uppercase tracking-wide opacity-80 truncate',
                  scale === 'lg' ? 'text-xs mt-1' : 'text-[0.5625rem] mt-0.5'
                )}
              >
                {catalogParts(resource, { size: false })
                  .map((p) => p.text)
                  .join(' · ')}
              </p>
            </div>
          )}
        </div>
      )}
      {/* The spine */}
      <span
        aria-hidden
        className={cn('absolute inset-y-0 left-0 w-1', src ? meta.bg : 'bg-black/25')}
      />
    </div>
  );
}
