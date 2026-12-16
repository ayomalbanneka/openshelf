import type { Resource } from '@/types';

/** The fields the catalogue components need; list and search responses both satisfy it. */
export type CatalogResource = Pick<Resource, 'id' | 'slug' | 'title' | 'type' | 'language'> &
  Partial<
    Pick<
      Resource,
      | 'author'
      | 'thumbnailUrl'
      | 'publicationYear'
      | 'pageCount'
      | 'duration'
      | 'fileSize'
      | 'examPaper'
      | '_count'
    >
  > & {
    /** Search results: title with <mark> around the matched terms (from the search engine). */
    highlightedTitle?: string;
  };
