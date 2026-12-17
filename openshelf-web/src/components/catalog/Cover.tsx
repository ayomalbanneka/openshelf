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
  /**
   * sm: too small for text (under ~80 px), shows the type icon. Otherwise type
   * scales with the cover's width. auto: icon or text, decided by a container
   * query, for covers whose width changes with the breakpoint.
   */
  scale?: 'sm' | 'md' | 'lg' | 'auto';
  className?: string;
}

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
        '@container relative aspect-[3/4] w-full overflow-hidden rounded-cover bg-sunken',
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
          // Next 16 dropped `priority`: load above-the-fold covers eagerly and first.
          loading={priority ? 'eager' : undefined}
          fetchPriority={priority ? 'high' : undefined}
          unoptimized={!isOptimisableImage(src)}
          className="object-cover"
        />
      ) : (
        <div
          aria-hidden
          className="absolute inset-0 flex flex-col justify-between p-[9%] pl-[14%] text-paper"
        >
          {(scale === 'sm' || scale === 'auto') && (
            // Too small for a legible title: the type icon stands in for it.
            <Icon
              className={cn('mt-auto size-5', scale === 'auto' && '@min-[6rem]:hidden')}
              strokeWidth={1.75}
            />
          )}
          {scale !== 'sm' && (
            <p
              lang={lang}
              className={cn(
                'font-display font-semibold text-[11cqi] leading-[1.12] line-clamp-6 [overflow-wrap:break-word] hyphens-auto',
                scale === 'auto' && '@max-[6rem]:hidden'
              )}
            >
              {resource.title}
            </p>
          )}
          {scale !== 'sm' && (
            <div
              className={cn(
                'border-t border-paper/40 pt-[6%]',
                scale === 'auto' && '@max-[6rem]:hidden'
              )}
            >
              {resource.author && (
                <p className="font-display italic truncate text-[7.5cqi]">{resource.author}</p>
              )}
              <p
                className={cn(
                  'font-mono uppercase tracking-wide truncate',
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
