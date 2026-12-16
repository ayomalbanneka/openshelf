import Link from 'next/link';
import type { Resource } from '@/types';
import { Cover } from '@/components/catalog/Cover';
import { CatalogLine } from '@/components/catalog/CatalogLine';
import { TypeLabel } from '@/components/catalog/TypeLabel';

const EXAM_TYPES: Record<string, string> = {
  PAST_PAPER: 'Past paper',
  MODEL_PAPER: 'Model paper',
  ASSIGNMENT: 'Assignment',
  QUIZ: 'Quiz',
};

/** Exam papers: subject, year, grade and source, visible without scrolling. */
function ExamFacts({ exam }: { exam: NonNullable<Resource['examPaper']> }) {
  const rows: [string, string | number | null | undefined][] = [
    ['Subject', exam.subject],
    ['Year', exam.year],
    ['Grade', exam.grade],
    ['From', exam.institution],
    ['Type', exam.examType ? (EXAM_TYPES[exam.examType] ?? exam.examType) : null],
    ['Term', exam.semester],
  ];
  return (
    <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-sm">
      {rows
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-ink-2">{k}</dt>
            <dd className="font-semibold">{v}</dd>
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
        <nav aria-label="Breadcrumb" className="mb-2 hidden text-sm text-ink-2 sm:block">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/browse" className="hover:text-ink hover:underline underline-offset-3">
                Browse
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link
                href={`/browse?category=${resource.category.slug}`}
                className="hover:text-ink hover:underline underline-offset-3"
              >
                {resource.category.name}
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
