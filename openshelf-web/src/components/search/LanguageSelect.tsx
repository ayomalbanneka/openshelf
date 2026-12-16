'use client';
import { useRouter } from 'next/navigation';
import { LANGUAGES } from '@/lib/resource-meta';
import { browseHref, type BrowseParams } from '@/lib/browse-params';

export function LanguageSelect({ params }: { params: BrowseParams }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="search-language" className="text-sm text-ink-2 max-sm:sr-only">
        Language
      </label>
      <select
        id="search-language"
        value={params.language ?? ''}
        onChange={(e) =>
          router.push(browseHref(params, { language: e.target.value || undefined }, '/search'), {
            scroll: false,
          })
        }
        className="h-11 pointer-fine:h-9 rounded-control border border-field bg-surface px-2 text-sm font-semibold"
      >
        <option value="">Any language</option>
        {LANGUAGES.map((l) => (
          <option key={l.value} value={l.value}>
            {l.label}
          </option>
        ))}
      </select>
    </div>
  );
}
