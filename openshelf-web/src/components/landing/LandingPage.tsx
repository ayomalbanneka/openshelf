import Link from 'next/link';
import { Suspense } from 'react';
import { Star } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { ButtonLink } from '@/components/ui/Button';
import { HeaderSearch } from '@/components/shell/HeaderSearch';
import { TypeTabs } from '@/components/browse/TypeTabs';
import { ResourceTile } from '@/components/catalog/ResourceTile';
import { TypeLabel } from '@/components/catalog/TypeLabel';
import { TYPE_META } from '@/lib/resource-meta';
import { ExamFinder } from './ExamFinder';
import { REPO_URL, githubStars, recentByType } from './data';

const STEPS = [
  'Upload a PDF or audio file and say what it is: book, course, past paper, document or audio.',
  'A moderator checks it, and every file is scanned for malware before anyone can open it.',
  'Once it’s approved it’s public, searchable and free, and you’re told when that happens.',
];

async function RecentUploads() {
  const shelves = await recentByType(6);
  if (shelves.length === 0) return null;
  return (
    <section aria-labelledby="recent-heading" className="border-t border-rule py-10 sm:py-14">
      <Container>
        <h2 id="recent-heading" className="font-display text-3xl font-semibold tracking-tight">
          Recently added
        </h2>
        <div className="mt-6 flex flex-col gap-10">
          {shelves.map(({ type, items }, shelf) => (
            <div key={type}>
              <div className="mb-3 flex items-baseline justify-between gap-4">
                <h3>
                  <TypeLabel type={type} className="text-sm" />
                </h3>
                <Link
                  href={`/browse?type=${type}`}
                  className="prose-link shrink-0 text-sm font-semibold"
                >
                  All {TYPE_META[type].plural.toLowerCase()}
                </Link>
              </div>
              <ul className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto scroll-px-4 px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
                {items.map((r, i) => (
                  <li key={r.id} className="w-36 shrink-0 snap-start sm:w-auto">
                    <ResourceTile
                      resource={r}
                      headingLevel={3}
                      // The first shelf's opening covers are the likely LCP on phones.
                      priority={shelf === 0 && i < 2}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

async function OpenSource() {
  const stars = await githubStars();
  return (
    <a
      href={REPO_URL}
      className="inline-flex min-h-11 items-center gap-2 rounded-control border border-field bg-surface px-4 text-sm font-semibold hover:border-ink"
    >
      <Star className="size-4" aria-hidden />
      {stars !== null ? (
        <>
          <span className="font-mono tabular">{stars.toLocaleString()}</span>
          {stars === 1 ? 'star' : 'stars'} on GitHub
        </>
      ) : (
        'Source on GitHub'
      )}
    </a>
  );
}

export function LandingPage() {
  return (
    <>
      {/* Search first: the fastest proof that there's something here. */}
      <section aria-labelledby="hero-heading" className="pt-10 pb-10 sm:pt-16 sm:pb-14">
        <Container>
          <div className="max-w-[45rem]">
            <h1
              id="hero-heading"
              className="font-display text-5xl font-semibold leading-[1.05] tracking-tight"
            >
              Free books, courses and{' '}
              <span className="bg-[linear-gradient(transparent_62%,var(--highlight)_62%,var(--highlight)_90%,transparent_90%)]">
                past papers
              </span>
            </h1>
            <p className="mt-4 max-w-[38rem] text-lg text-ink-2">
              Shared by students and teachers, readable on any phone. You don&rsquo;t need an
              account to read.
            </p>
            <Suspense fallback={<div className="mt-6 h-14" />}>
              <HeaderSearch
                id="hero-search"
                landmarkLabel="Library"
                className="mt-6 h-14 text-base"
              />
            </Suspense>
          </div>
          <div className="mt-6">
            <TypeTabs params={{}} />
          </div>
        </Container>
      </section>

      <Suspense fallback={<div className="h-96 border-t border-rule" />}>
        <RecentUploads />
      </Suspense>

      <section
        aria-labelledby="finder-heading"
        className="border-t border-rule bg-sunken py-10 sm:py-14"
      >
        <Container>
          <div className="max-w-[45rem]">
            <h2 id="finder-heading" className="font-display text-3xl font-semibold tracking-tight">
              Find a past paper
            </h2>
            <p className="mt-2 mb-6 text-base text-ink-2">
              Search by subject and year. Many papers come with the mark scheme.
            </p>
          </div>
          <ExamFinder />
        </Container>
      </section>

      <section aria-labelledby="contribute-heading" className="border-t border-rule py-10 sm:py-14">
        <Container className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2
              id="contribute-heading"
              className="font-display text-3xl font-semibold tracking-tight"
            >
              How contributing works
            </h2>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/upload">Upload a resource</ButtonLink>
              <Suspense>
                <OpenSource />
              </Suspense>
            </div>
          </div>
          <ol className="border-t border-rule">
            {STEPS.map((step, i) => (
              <li key={i} className="flex gap-4 border-b border-rule py-4">
                <span className="font-mono text-sm text-ink-2 tabular">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="text-base">{step}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
    </>
  );
}
