import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { localName, type Locale } from '@/lib/taxonomy';
import type { Resource } from '@/types';
import { Cover } from '@/components/catalog/Cover';
import { CatalogLine } from '@/components/catalog/CatalogLine';
import { TypeLabel } from '@/components/catalog/TypeLabel';

const EXAM_TYPES = new Set(['PAST_PAPER', 'MODEL_PAPER', 'ASSIGNMENT', 'QUIZ']);

/** Exam papers: subject, year, grade and source, visible without scrolling. */
function ExamFacts({ exam }: { exam: NonNullable<Resource['examPaper']> }) {
  const t = useTranslations('resource.exam');
  const kind = exam.examType;
  const rows: [string, string | number | null | undefined][] = [
    [t('subject'), exam.subject],
    [t('year'), exam.year],
    [t('grade'), exam.grade],
    [t('from'), exam.institution],
    [t('type'), kind ? (EXAM_TYPES.has(kind) ? t(kind) : kind) : null],
    [t('term'), exam.semester],
  ];
  return (
    <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-0.5 text-sm">
      {rows
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-ink-2">{k}</dt>
            <dd className="font-semibold [overflow-wrap:anywhere]">{v}</dd>
          </div>
        ))}
    </dl>
  );
}

export function ResourceHeader({
  resource,
  actions,
}: {
  resource: Resource;
  actions: React.ReactNode;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const lang = resource.language && resource.language !== 'en' ? resource.language : undefined;
  return (
    <header className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-x-10">
      <div className="sm:row-span-2">
        <Cover
          resource={resource}
          sizes="(min-width: 1024px) 224px, (min-width: 640px) 160px, 112px"
          scale="lg"
          priority
          className="ring-1 ring-rule"
        />
      </div>
      <div className="min-w-0 flex-1">
        <nav
          aria-label={t('resource.breadcrumb')}
          className="mb-2 hidden text-sm text-ink-2 sm:block"
        >
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/browse" className="hover:text-ink hover:underline underline-offset-3">
                {t('nav.browse')}
              </Link>
            </li>
            <li aria-hidden>/</li>
            {resource.category.parent && (
              <>
                <li>
                  <Link
                    href={`/browse?category=${resource.category.parent.slug}`}
                    className="hover:text-ink hover:underline underline-offset-3"
                  >
                    {localName(resource.category.parent, locale)}
                  </Link>
                </li>
                <li aria-hidden>/</li>
              </>
            )}
            <li>
              <Link
                href={`/browse?category=${resource.category.slug}`}
                className="hover:text-ink hover:underline underline-offset-3"
              >
                {localName(resource.category, locale)}
              </Link>
            </li>
          </ol>
        </nav>
        <TypeLabel type={resource.type} />
        <h1
          lang={lang}
          className="mt-1 font-display text-2xl font-semibold leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-4xl lg:text-5xl"
        >
          {resource.title}
        </h1>
        {resource.author && (
          <p lang={lang} className="mt-1 text-base text-ink-2 sm:text-lg">
            {resource.author}
          </p>
        )}
        <CatalogLine resource={resource} className="mt-2" />
        {resource.examPaper && <ExamFacts exam={resource.examPaper} />}
      </div>
      <div className="col-span-2 sm:col-span-1 sm:col-start-2 sm:self-end">{actions}</div>
    </header>
  );
}
