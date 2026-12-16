import Link from 'next/link';
import { cn } from '@/lib/utils';
import { RESOURCE_TYPES, TYPE_META } from '@/lib/resource-meta';
import { browseHref, type BrowseParams } from '@/lib/browse-params';

/**
 * Resource types as a scrollable segmented control of links. Each tab is a
 * filter in the URL, so it can be shared and Back returns to it.
 */
export function TypeTabs({ params, base = '/browse' }: { params: BrowseParams; base?: string }) {
  const tabs = [
    { value: '', label: 'All' },
    ...RESOURCE_TYPES.map((t) => ({ value: t, label: TYPE_META[t].plural })),
  ];
  const current = params.type ?? '';
  return (
    <nav aria-label="Resource type" className="-mx-4 sm:mx-0">
      <ul className="no-scrollbar flex gap-1 overflow-x-auto scroll-px-4 px-4 sm:px-0">
        {tabs.map((t) => {
          const active = current === t.value;
          const Icon = t.value ? TYPE_META[t.value as keyof typeof TYPE_META].icon : null;
          return (
            <li key={t.value || 'all'} className="shrink-0">
              <Link
                href={browseHref(params, { type: t.value || undefined }, base)}
                aria-current={active ? 'page' : undefined}
                scroll={false}
                className={cn(
                  'relative flex min-h-11 items-center gap-2 rounded-control border px-3.5 text-sm font-semibold',
                  active
                    ? 'border-highlight bg-highlight text-[#1a2226]'
                    : 'border-rule bg-surface text-ink hover:border-ink'
                )}
              >
                {Icon && <Icon className="size-4" aria-hidden />}
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
