import { ResourceRow } from '@/components/catalog/ResourceRow';
import { Highlighted } from '@/components/catalog/Highlighted';
import type { ResourceType } from '@/types';

export interface SearchHit {
  id: string;
  title: string;
  slug: string;
  description?: string;
  type: string;
  language: string;
  author?: string;
  thumbnailUrl?: string;
  pageCount?: number;
  publicationYear?: number;
  fileSize?: number;
  viewCount: number;
  categoryName?: string;
  categorySlug?: string;
  tags?: string[];
  _formatted?: {
    title?: string;
    author?: string;
    description?: string;
  };
}

/** A search hit as a resource row, with matches marked by the highlighter. */
export function SearchResultCard({ hit }: { hit: SearchHit }) {
  const snippet = hit._formatted?.description || hit.description;
  return (
    <ResourceRow
      headingLevel={2}
      resource={{
        id: hit.id,
        slug: hit.slug,
        title: hit.title,
        type: hit.type as ResourceType,
        language: hit.language,
        author: hit.author,
        thumbnailUrl: hit.thumbnailUrl,
        pageCount: hit.pageCount,
        publicationYear: hit.publicationYear,
        fileSize: hit.fileSize,
        highlightedTitle: hit._formatted?.title,
      }}
    >
      {snippet && (
        <p className="mt-1 line-clamp-2 text-sm text-ink-2 max-w-[65ch]">
          <Highlighted text={snippet} />
        </p>
      )}
    </ResourceRow>
  );
}
