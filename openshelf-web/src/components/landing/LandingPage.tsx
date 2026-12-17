import Link from 'next/link';
import { Suspense, type CSSProperties, type ReactNode } from 'react';
import { ArrowRight, ScanLine, Star, Upload, Globe2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/Container';
import { ButtonLink } from '@/components/ui/Button';
import { HeaderSearch } from '@/components/shell/HeaderSearch';
import { TypeTabs } from '@/components/browse/TypeTabs';
import { TYPE_META, RESOURCE_TYPES } from '@/lib/resource-meta';
import { cn } from '@/lib/utils';
import { ExamFinder } from './ExamFinder';
import { HeroArt } from './HeroArt';
import { CoverMarquee } from './CoverMarquee';
import { REPO_URL, githubStars, recentByType } from './data';

const H2 = 'font-display text-3xl font-semibold tracking-tight sm:text-4xl';
const EYEBROW = 'mb-2 font-mono text-xs uppercase tracking-[0.08em] text-ink-2';

const stagger = (i: number): CSSProperties => ({ animationDelay: `${120 + i * 90}ms` });

/* ── Hero ─────────────────────────────────────────────────────── */

function Hero() {
  const t = useTranslations('landing');
  return (
    <section
      aria-labelledby="hero-heading"
      className="overflow-hidden pt-10 pb-12 sm:pt-16 sm:pb-16"
    >
      <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="min-w-0 max-w-[40rem]">
          <p className={cn(EYEBROW, 'rise-in')} style={stagger(0)}>
            {t('eyebrow')}
          </p>
          <h1
            id="hero-heading"
            className="rise-in font-display text-[clamp(2.25rem,12.5vw,3rem)] font-semibold leading-[1.04] tracking-tight [overflow-wrap:break-word] sm:text-6xl"
            style={stagger(1)}
          >
            {t.rich('headline', {
              mark: (chunks) => <span className="hl-sweep">{chunks}</span>,
            })}
          </h1>
          <p className="rise-in mt-5 max-w-[36rem] text-lg text-ink-2" style={stagger(2)}>
            {t('lede')}
          </p>
          <div className="rise-in" style={stagger(3)}>
            <Suspense fallback={<div className="mt-7 h-14" />}>
              <HeaderSearch
                id="hero-search"
                landmarkLabel={t('searchLabel')}
                className="mt-7 h-14 text-base"
              />
            </Suspense>
          </div>
          <div className="rise-in mt-5" style={stagger(4)}>
            <TypeTabs params={{}} />
          </div>
        </div>
        <HeroArt className="rise-in hidden lg:block" />
      </Container>
    </section>
  );
}

/* ── What's on the shelves (real covers and real counts) ──────── */

async function Shelves() {
  const t = await getTranslations();
  const shelves = await recentByType(8);
  if (shelves.length === 0) return null;
  const covers = shelves.flatMap((s) => s.items);
  const counts = new Map(shelves.map((s) => [s.type, s.total]));

  return (
    <section
      aria-labelledby="shelves-heading"
      className="border-t border-rule bg-sunken py-12 sm:py-16"
    >
      <div className="reveal">
        <CoverMarquee
          items={covers}
          eyebrow={t('landing.shelvesEyebrow')}
          title={t('landing.shelvesTitle')}
          headingId="shelves-heading"
        />
      </div>
      <Container>
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {RESOURCE_TYPES.map((type) => {
            const meta = TYPE_META[type];
            const Icon = meta.icon;
            const n = counts.get(type) ?? 0;
            return (
              <li key={type} className="reveal">
                <Link
                  href={`/browse?type=${type}`}
                  className="group relative flex h-full flex-col gap-6 overflow-hidden rounded-[10px] border border-rule bg-surface p-4 no-underline transition-[transform,border-color] duration-200 hover:-translate-y-1 hover:border-ink"
                >
                  <span aria-hidden className={cn('absolute inset-x-0 top-0 h-1', meta.bg)} />
                  <Icon
                    aria-hidden
                    className={cn(
                      'size-7 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110',
                      meta.text
                    )}
                  />
                  <span>
                    <span className="block font-semibold">{t(`types.${type}.plural`)}</span>
                    <span className="font-mono text-sm text-ink-2 tabular">
                      {n > 0 ? t('landing.titles', { count: n }) : t('landing.comingSoon')}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="absolute bottom-4 right-4 size-4 -translate-x-1 text-ink-2 opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

/* ── What it does for you ─────────────────────────────────────── */

function Feature({ title, children, art }: { title: string; children: ReactNode; art: ReactNode }) {
  return (
    <li className="reveal flex flex-col overflow-hidden rounded-[12px] border border-rule bg-surface">
      <div
        aria-hidden
        className="flex h-44 items-center justify-center border-b border-rule bg-sunken px-6"
      >
        {art}
      </div>
      <div className="p-5">
        <h3 className="font-display text-xl font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-ink-2">{children}</p>
      </div>
    </li>
  );
}

function Features() {
  const t = useTranslations('landing');
  return (
    <section aria-labelledby="features-heading" className="border-t border-rule py-12 sm:py-16">
      <Container>
        <div className="reveal mb-8 max-w-[40rem]">
          <p className={EYEBROW}>{t('featuresEyebrow')}</p>
          <h2 id="features-heading" className={H2}>
            {t('featuresTitle')}
          </h2>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Feature
            title={t('f1Title')}
            art={
              <div className="w-full max-w-[12rem] rounded-[8px] border border-rule bg-surface p-4">
                <div className="flex justify-between font-mono text-[11px] text-ink-2">
                  <span>{t('f1Chapter')}</span>
                  <span>p. 48</span>
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-sunken">
                  <div className="sc-read h-full rounded-full bg-ink" />
                </div>
                <p className="mt-3 text-xs font-semibold">{t('f1Continue')}</p>
              </div>
            }
          >
            {t('f1Body')}
          </Feature>
          <Feature
            title={t('f2Title')}
            art={
              <div className="relative w-full max-w-[12rem] rounded-[8px] border border-rule bg-surface p-4">
                <p className="font-mono text-[11px] uppercase text-type-exam">
                  A/L · 2023 · Paper I
                </p>
                {[90, 70, 82].map((w, i) => (
                  <div
                    key={i}
                    className="mt-2.5 h-1.5 rounded-full bg-rule"
                    style={{ width: `${w}%` }}
                  />
                ))}
                <svg viewBox="0 0 24 24" className="absolute -right-3 -top-3 size-10">
                  <circle
                    cx="12"
                    cy="12"
                    r="11"
                    fill="var(--surface)"
                    stroke="var(--status-success)"
                    strokeWidth="1.6"
                  />
                  <path
                    className="draw"
                    d="M7 12.5l3.2 3.2L17 9"
                    fill="none"
                    stroke="var(--status-success)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            }
          >
            {t('f2Body')}
          </Feature>
          <Feature
            title={t('f3Title')}
            art={
              <span className="cycle font-display text-4xl font-semibold">
                <span>English</span>
                <span className="font-[family-name:var(--font-sinhala)]">සිංහල</span>
                <span className="font-[family-name:var(--font-tamil)]">தமிழ்</span>
              </span>
            }
          >
            {t('f3Body')}
          </Feature>
          <Feature
            title={t('f4Title')}
            art={
              <div className="flex w-full max-w-[13rem] flex-col gap-2 text-xs">
                <p className="bubble self-start rounded-[10px] rounded-bl-[2px] bg-surface px-3 py-2 shadow-sm">
                  {t('f4Q')}
                </p>
                <p
                  className="bubble self-end rounded-[10px] rounded-br-[2px] bg-ink px-3 py-2 text-paper"
                  style={{ animationDelay: '0.8s' }}
                >
                  {t('f4A')}
                </p>
                <p
                  className="bubble self-start rounded-[10px] rounded-bl-[2px] bg-highlight px-3 py-2 text-[#1a2226]"
                  style={{ animationDelay: '1.6s' }}
                >
                  {t('f4T')}
                </p>
              </div>
            }
          >
            {t('f4Body')}
          </Feature>
        </ul>
      </Container>
    </section>
  );
}

/* ── Past-paper finder ────────────────────────────────────────── */

function Finder() {
  const t = useTranslations('landing');
  return (
    <section
      aria-labelledby="finder-heading"
      className="border-t border-rule bg-sunken py-12 sm:py-16"
    >
      <Container>
        <div className="reveal max-w-[40rem]">
          <p className={EYEBROW}>{t('finderEyebrow')}</p>
          <h2 id="finder-heading" className={H2}>
            {t('finderTitle')}
          </h2>
          <p className="mt-2 mb-6 text-base text-ink-2">{t('finderBody')}</p>
        </div>
        <div className="reveal">
          <ExamFinder />
        </div>
      </Container>
    </section>
  );
}

/* ── How contributing works ───────────────────────────────────── */

const STEPS = [
  { icon: Upload, key: 's1' },
  { icon: ScanLine, key: 's2' },
  { icon: Globe2, key: 's3' },
] as const;

async function OpenSource() {
  const t = await getTranslations('landing');
  const stars = await githubStars();
  return (
    <a
      href={REPO_URL}
      className="inline-flex min-h-11 items-center gap-2 rounded-control border border-field bg-surface px-4 text-sm font-semibold hover:border-ink"
    >
      <Star className="size-4" aria-hidden />
      {stars !== null ? t('stars', { count: stars }) : t('source')}
    </a>
  );
}

function Contribute() {
  const t = useTranslations('landing');
  return (
    <section aria-labelledby="contribute-heading" className="border-t border-rule py-12 sm:py-16">
      <Container>
        <div className="reveal mb-10 max-w-[40rem]">
          <p className={EYEBROW}>{t('contributeEyebrow')}</p>
          <h2 id="contribute-heading" className={H2}>
            {t('contributeTitle')}
          </h2>
        </div>
        <ol className="relative grid gap-8 lg:grid-cols-3 lg:gap-6">
          {/* The line that joins the steps: down on phones, across on desktop. */}
          <span
            aria-hidden
            className="step-line absolute left-[1.375rem] top-2 bottom-2 w-px bg-ink lg:hidden"
          />
          <span
            aria-hidden
            className="absolute left-12 right-12 top-[1.375rem] hidden h-px bg-rule lg:block"
          />
          {STEPS.map(({ icon: Icon, key }, i) => (
            <li key={key} className="reveal relative flex gap-4 lg:flex-col">
              <span className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border border-ink bg-paper">
                <Icon className="size-5" aria-hidden />
              </span>
              <div>
                <p className="font-mono text-xs text-ink-2 tabular">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-1 text-lg font-semibold">{t(`${key}Title`)}</h3>
                <p className="mt-1 max-w-[34ch] text-base text-ink-2">{t(`${key}Body`)}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="reveal mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/upload">{t('uploadCta')}</ButtonLink>
          <Suspense>
            <OpenSource />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}

/* ── Closing band ─────────────────────────────────────────────── */

function Closing() {
  const t = useTranslations('landing');
  return (
    <section aria-labelledby="closing-heading" className="bg-ink py-14 text-paper sm:py-20">
      <Container className="reveal flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[36rem]">
          <h2
            id="closing-heading"
            className="font-display text-3xl font-semibold tracking-tight sm:text-5xl"
          >
            {t('closingTitle')}
          </h2>
          <p className="mt-4 text-lg opacity-80">{t('closingBody')}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/browse"
            className="inline-flex min-h-11 items-center rounded-control bg-highlight px-5 text-sm font-semibold text-[#1a2226] no-underline hover:brightness-95"
          >
            {t('closingBrowse')}
          </Link>
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center rounded-control border border-paper/40 px-5 text-sm font-semibold text-paper no-underline hover:border-paper"
          >
            {t('closingJoin')}
          </Link>
        </div>
      </Container>
    </section>
  );
}

export function LandingPage() {
  return (
    <>
      <Hero />
      <Suspense fallback={<div className="h-96 border-t border-rule bg-sunken" />}>
        <Shelves />
      </Suspense>
      <Features />
      <Finder />
      <Contribute />
      <Closing />
    </>
  );
}
