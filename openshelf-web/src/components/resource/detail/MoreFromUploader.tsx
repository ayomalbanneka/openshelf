'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { http } from '@/lib/api';
import { ResourceList } from '@/components/catalog/ResourceList';
import type { CatalogResource } from '@/components/catalog/types';

export function MoreFromUploader({
  uploader,
  excludeId,
}: {
  uploader: { id: string; name: string };
  excludeId: string;
}) {
  const [items, setItems] = useState<CatalogResource[]>([]);

  useEffect(() => {
    let active = true;
    http
      .get(`/users/${uploader.id}/uploads`)
      .then(({ data }) => {
        const list: CatalogResource[] = Array.isArray(data) ? data : (data?.data ?? []);
        if (active) setItems(list.filter((r) => r.id !== excludeId).slice(0, 4));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [uploader.id, excludeId]);

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="more-heading">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="more-heading" className="font-display text-2xl font-semibold">
          More from {uploader.name}
        </h2>
        <Link href={`/user/${uploader.id}`} className="prose-link shrink-0 text-sm font-semibold">
          All uploads
        </Link>
      </div>
      <ResourceList resources={items} />
    </section>
  );
}
