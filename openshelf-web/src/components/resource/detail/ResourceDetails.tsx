'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Resource } from '@/types';
import { formatBytes, formatDuration, languageName } from '@/lib/resource-meta';
import { findLanguage } from '@/lib/languages';
import { levelName, localName, type Locale } from '@/lib/taxonomy';
import { formatDate } from '@/lib/locale-data';
import { useLocale, useTranslations } from 'next-intl';

const CLAMP_AT = 280;

function Description({ text, lang, dir }: { text: string; lang?: string; dir?: 'rtl' }) {
  const t = useTranslations('resource');
  const [open, setOpen] = useState(false);
  const long = text.length > CLAMP_AT;
  return (
    <div>
      <p
        id="resource-description"
        lang={lang}
        dir={dir}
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
          {open ? t('less') : t('more')}
        </button>
      )}
    </div>
  );
}

export function ResourceDetails({ resource }: { resource: Resource }) {
  // "mul" (several languages) gives a screen reader nothing to switch voices on.
  const lang =
    resource.language && resource.language !== 'en' && resource.language !== 'mul'
      ? resource.language
      : undefined;
  const dir = findLanguage(resource.language)?.rtl ? 'rtl' : undefined;
  const t = useTranslations('resource');
  const locale = useLocale() as Locale;
  const { category } = resource;
  const rows: [string, React.ReactNode][] = [];
  rows.push([
    t('subject'),
    <span key="c">
      {category.parent && (
        <>
          <Link href={`/browse?category=${category.parent.slug}`} className="prose-link">
            {localName(category.parent, locale)}
          </Link>
          <span aria-hidden> › </span>
        </>
      )}
      <Link href={`/browse?category=${category.slug}`} className="prose-link">
        {localName(category, locale)}
      </Link>
    </span>,
  ]);
  if (resource.level)
    rows.push([
      t('level'),
      <Link key="l" href={`/browse?level=${resource.level}`} className="prose-link">
        {levelName(resource.level, locale)}
      </Link>,
    ]);
  if (resource.curriculum)
    rows.push([
      t('curriculum'),
      <Link key="cu" href={`/browse?curriculum=${resource.curriculum.slug}`} className="prose-link">
        {localName(resource.curriculum, locale)}
      </Link>,
    ]);
  rows.push([t('language'), languageName(resource.language)]);
  if (resource.publisher) rows.push([t('publisher'), resource.publisher]);
  if (resource.publicationYear) rows.push([t('published'), resource.publicationYear]);
  if (resource.edition) rows.push([t('edition'), resource.edition]);
  if (resource.isbn)
    rows.push([
      t('isbn'),
      <span key="i" className="font-mono tabular">
        {resource.isbn}
      </span>,
    ]);
  if (resource.pageCount) rows.push([t('pages'), resource.pageCount]);
  if (resource.duration) rows.push([t('length'), formatDuration(resource.duration)]);
  if (resource.fileSize) rows.push([t('fileSize'), formatBytes(resource.fileSize)]);
  if (resource.uploadedBy)
    rows.push([
      t('uploadedBy'),
      <Link key="u" href={`/user/${resource.uploadedBy.id}`} className="prose-link">
        {resource.uploadedBy.name}
      </Link>,
    ]);
  rows.push([
    t('added'),
    <time key="t" dateTime={resource.createdAt}>
      {formatDate(resource.createdAt, locale)}
    </time>,
  ]);

  return (
    <section aria-labelledby="about-heading" className="flex flex-col gap-6">
      <h2 id="about-heading" className="sr-only">
        {t('about')}
      </h2>
      {resource.description && <Description text={resource.description} lang={lang} dir={dir} />}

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
          <h3 className="mb-2 text-sm font-semibold text-ink-2">{t('tags')}</h3>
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
        {t('views', { count: resource.viewCount })}
        {resource._count ? ` · ${t('saves', { count: resource._count.bookmarks })}` : ''}
      </p>
    </section>
  );
}
