import type { CatalogResource } from '@/components/catalog/types';
import { RESOURCE_TYPES } from '@/lib/resource-meta';
import type { ResourceType } from '@/types';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
const REPO = 'ayomalbanneka/openshelf';

/** Recent uploads per type, cached for five minutes. Types with nothing yet are left out. */
export async function recentByType(limit = 8) {
  const results = await Promise.all(
    RESOURCE_TYPES.map(async (type) => {
      try {
        const res = await fetch(`${API}/resources?type=${type}&limit=${limit}`, {
          next: { revalidate: 300 },
        });
        if (!res.ok) return { type, items: [] as CatalogResource[], total: 0 };
        const body = await res.json();
        const items = (body.data ?? []) as CatalogResource[];
        const total = typeof body.meta?.total === 'number' ? body.meta.total : items.length;
        return { type, items, total };
      } catch {
        return { type, items: [] as CatalogResource[], total: 0 };
      }
    })
  );
  return results.filter((r) => r.items.length > 0) as {
    type: ResourceType;
    items: CatalogResource[];
    /** The real number of published resources of this type, from the API. */
    total: number;
  }[];
}

/** The real GitHub star count, or null if GitHub can't be reached. */
export async function githubStars(): Promise<number | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, {
      next: { revalidate: 3600 },
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return null;
    const body = await res.json();
    return typeof body.stargazers_count === 'number' ? body.stargazers_count : null;
  } catch {
    return null;
  }
}

export const REPO_URL = `https://github.com/${REPO}`;
