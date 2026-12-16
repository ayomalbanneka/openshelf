'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Resource } from '@/types';
import { formatBytes, formatDuration, languageName } from '@/lib/resource-meta';

const CLAMP_AT = 280;

function Description({ text, lang }: { text: string; lang?: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > CLAMP_AT;
  return (
    <div>
      <p
        id="resource-description"
        lang={lang}
        className={`max-w-[65ch] whitespace-pre-line text-base ${long && !open ? 'line-clamp-4' : ''}`}
      >
        {text}
      </p>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls="resource-description"
          onClick={() => setOpen((o) => !o)}
          className="mt-1 min-h-11 pointer-fine:min-h-8 text-sm font-semibold underline underline-offset-3"
        >
          {open ? 'Less' : 'More'}
        </button>
      )}
    </div>
  );
}

export function ResourceDetails({ resource }: { resource: Resource }) {
  const lang = resource.language && resource.language !== 'en' ? resource.language : undefined;
  const rows: [string, React.ReactNode][] = [];
  rows.push([
    'Category',
    <Link key="c" href={`/browse?category=${resource.category.slug}`} className="prose-link">
      {resource.category.name}
    </Link>,
  ]);
  rows.push(['Language', languageName(resource.language)]);
  if (resource.publisher) rows.push(['Publisher', resource.publisher]);
  if (resource.publicationYear) rows.push(['Published', resource.publicationYear]);
  if (resource.edition) rows.push(['Edition', resource.edition]);
  if (resource.isbn)
    rows.push([
      'ISBN',
      <span key="i" className="font-mono tabular">
        {resource.isbn}
      </span>,
    ]);
  if (resource.pageCount) rows.push(['Pages', resource.pageCount]);
  if (resource.duration) rows.push(['Length', formatDuration(resource.duration)]);
  if (resource.fileSize) rows.push(['File size', formatBytes(resource.fileSize)]);
  if (resource.uploadedBy)
    rows.push([
      'Uploaded by',
      <Link key="u" href={`/user/${resource.uploadedBy.id}`} className="prose-link">
        {resource.uploadedBy.name}
      </Link>,
    ]);
  rows.push([
    'Added',
    <time key="t" dateTime={resource.createdAt}>
      {new Date(resource.createdAt).toLocaleDateString('en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })}
    </time>,
  ]);

  return (
    <section aria-labelledby="about-heading" className="flex flex-col gap-6">
      <h2 id="about-heading" className="sr-only">
        About this resource
      </h2>
      {resource.description && <Description text={resource.description} lang={lang} />}

      <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] border-t border-rule text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="border-b border-rule py-2 pr-4 text-ink-2">{k}</dt>
            <dd className="border-b border-rule py-2 [overflow-wrap:anywhere]">{v}</dd>
          </div>
        ))}
      </dl>

      {resource.tags.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-ink-2">Tags</h3>
          <ul className="flex flex-wrap gap-2">
            {resource.tags.map(({ tag }) => (
              <li key={tag.id}>
                <Link
                  href={`/search?q=${encodeURIComponent(tag.name)}`}
                  prefetch={false}
                  className="inline-flex min-h-9 items-center rounded-full border border-rule bg-surface px-3 text-sm hover:border-ink"
                >
                  {tag.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="font-mono text-xs text-ink-2 tabular">
        {resource.viewCount.toLocaleString()} views
        {resource._count ? ` · ${resource._count.bookmarks.toLocaleString()} saves` : ''}
      </p>
    </section>
  );
}
