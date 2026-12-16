'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

type Tier = 'SUPPORTER' | 'PATRON';

const TIERS: { tier: Tier; name: string; price: string; perks: string[] }[] = [
  {
    tier: 'SUPPORTER',
    name: 'Supporter',
    price: '$3',
    perks: [
      'Supporter badge on your profile',
      'Higher upload size limit',
      'Listed on the public Supporters page',
    ],
  },
  {
    tier: 'PATRON',
    name: 'Patron',
    price: '$8',
    perks: [
      'Everything in Supporter',
      'Priority review queue for your uploads',
      'Early access to new features',
      'Patron badge on your profile',
    ],
  },
];

const FUNDS = [
  ['Hosting and storage', 'Servers, file storage and bandwidth for every PDF and recording.'],
  ['Keeping it free', 'No paywalls and no ads, for every reader.'],
  ['Open-source work', 'Maintainer time on fixes and new features.'],
  ['Contributors', 'Helping new contributors and moderators get started.'],
];

const FAQ = [
  [
    'Is OpenShelf really free?',
    'Yes. Every resource and every feature is free for everyone. Plans are voluntary and pay for running the service.',
  ],
  [
    'Can I cancel any time?',
    'Yes, from Settings, Support OpenShelf. You keep the perks until the end of the period you paid for.',
  ],
  [
    'How do I pay?',
    'By card, through Stripe. Your card details go to Stripe and never reach our servers.',
  ],
  [
    'Does a plan change what I can read?',
    'No. Plans add profile perks and a faster review queue for uploads, never access to content.',
  ],
];

function CheckoutResult() {
  const result = useSearchParams().get('checkout');
  if (result === 'success')
    return (
      <Alert tone="success" title="Thank you for supporting OpenShelf" className="mb-8">
        Your badge will show on your profile in a minute or two.
      </Alert>
    );
  if (result === 'canceled')
    return <Alert className="mb-8">Checkout was cancelled, and you weren&apos;t charged.</Alert>;
  return null;
}

export function SupportPage() {
  const { user } = useAuthStore();
  const [loadingTier, setLoadingTier] = useState<Tier | null>(null);
  const [error, setError] = useState('');
  const sub = user?.subscription;
  const subscribed = sub?.status === 'ACTIVE' || sub?.status === 'PAST_DUE';

  const subscribe = async (tier: Tier) => {
    if (!user) {
      window.location.assign('/login?next=/support');
      return;
    }
    setLoadingTier(tier);
    setError('');
    try {
      const { url } = await api.payments.checkout(tier);
      window.location.assign(url);
    } catch (err) {
      setError(getErrorMessage(err, "Checkout didn't open. Try again."));
      setLoadingTier(null);
    }
  };

  return (
    <Container size="reading" className="py-10 sm:py-14">
      <Suspense>
        <CheckoutResult />
      </Suspense>

      <header className="mb-10">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Support OpenShelf
        </h1>
        <p className="mt-4 max-w-[52ch] text-lg text-ink-2">
          OpenShelf is free and open source, and it stays that way. A plan is optional: it pays for
          hosting and adds a few small perks. It never unlocks content, because nothing is locked.
        </p>
      </header>

      {subscribed && sub && (
        <Alert
          tone="success"
          title={`You're a ${sub.tier === 'PATRON' ? 'Patron' : 'Supporter'}. Thank you.`}
          className="mb-8"
          action={
            <Link href="/settings?section=subscription" className="text-sm font-semibold underline">
              Manage your plan
            </Link>
          }
        />
      )}
      {error && (
        <Alert tone="error" className="mb-6">
          {error}
        </Alert>
      )}

      <ul className="grid gap-4 sm:grid-cols-2">
        {TIERS.map((t) => {
          const current = subscribed && sub?.tier === t.tier;
          return (
            <li
              key={t.tier}
              className={cn(
                'flex flex-col rounded-control border bg-surface p-5',
                current ? 'border-ink shadow-[inset_0_0_0_1px_var(--ink)]' : 'border-rule'
              )}
            >
              <h2 className="font-display text-2xl font-semibold">{t.name}</h2>
              <p className="mt-1">
                <span className="font-display text-4xl font-semibold tabular">{t.price}</span>
                <span className="ml-1 text-ink-2">a month</span>
              </p>
              <ul className="mt-5 flex flex-1 flex-col gap-2 text-sm">
                {t.perks.map((p) => (
                  <li key={p} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-ink-2" />
                    {p}
                  </li>
                ))}
              </ul>
              <Button
                className="mt-6"
                block
                variant={current ? 'secondary' : 'primary'}
                disabled={current || loadingTier !== null}
                onClick={() => subscribe(t.tier)}
                aria-label={
                  current
                    ? `${t.name}: your current plan`
                    : `Become a ${t.name}, ${t.price} a month`
                }
              >
                {loadingTier === t.tier && <Spinner />}
                {current ? 'Your current plan' : `Become a ${t.name}`}
              </Button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-ink-2">Paid by card through Stripe. Cancel any time.</p>

      <section className="mt-14" aria-labelledby="funds">
        <h2 id="funds" className="font-display text-2xl font-semibold">
          Where the money goes
        </h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {FUNDS.map(([term, desc]) => (
            <div key={term} className="border-t border-rule pt-3">
              <dt className="font-semibold">{term}</dt>
              <dd className="mt-1 text-sm text-ink-2">{desc}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-14" aria-labelledby="faq">
        <h2 id="faq" className="font-display text-2xl font-semibold">
          Questions
        </h2>
        <div className="mt-4 divide-y divide-rule border-y border-rule">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <span
                  aria-hidden
                  className="text-xl leading-none text-ink-2 transition-transform duration-150 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="pb-4 text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </Container>
  );
}
