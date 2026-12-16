'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { Spinner } from '@/components/ui/Spinner';
import { StatusPill, type StatusTone } from '@/components/ui/StatusPill';

type SubStatus = 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'INCOMPLETE';
type SubTier = 'SUPPORTER' | 'PATRON';
interface SubState {
  tier: SubTier;
  status: SubStatus;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

const TIER_NAME: Record<SubTier, string> = { SUPPORTER: 'Supporter', PATRON: 'Patron' };

const TIER_PERKS: Record<SubTier, string[]> = {
  SUPPORTER: [
    'Supporter badge on your profile',
    'Higher upload size limit',
    'Listed on the public Supporters page',
  ],
  PATRON: [
    'Patron badge on your profile',
    'Higher upload size limit',
    'Listed on the public Supporters page',
    'Priority review queue',
    'Early access to new features',
  ],
};

const STATUS: Record<SubStatus, { label: string; tone: StatusTone }> = {
  ACTIVE: { label: 'Active', tone: 'success' },
  PAST_DUE: { label: 'Payment failed', tone: 'error' },
  INCOMPLETE: { label: 'Payment pending', tone: 'warning' },
  CANCELED: { label: 'Ended', tone: 'neutral' },
};

function formatDate(iso: string | null) {
  return iso
    ? new Date(iso).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null;
}

export function SubscriptionSection() {
  const { user, fetchMe } = useAuthStore();
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');

  // The plan can change in Stripe while this page is closed; refresh on open.
  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const sub = user?.subscription as SubState | null | undefined;

  const openPortal = async () => {
    setOpening(true);
    setError('');
    try {
      const { url } = await api.payments.portal();
      window.location.assign(url);
    } catch (err) {
      setError(getErrorMessage(err, "The billing page didn't open. Try again."));
      setOpening(false);
    }
  };

  if (!sub || sub.status === 'CANCELED') {
    return (
      <div className="flex flex-col gap-6">
        {sub?.status === 'CANCELED' && (
          <Alert title={`Your ${TIER_NAME[sub.tier]} plan has ended`}>
            The perks are off. You can start again whenever you like.
          </Alert>
        )}
        <Panel title="Support OpenShelf" headingLevel={3}>
          <p className="max-w-[55ch] text-sm text-ink-2">
            Nothing on OpenShelf is paywalled, and nothing will be. Support plans pay for hosting
            and storage. From $3 a month, cancel any time.
          </p>
          <ButtonLink href="/support" className="mt-4">
            {sub ? 'See plans again' : 'See plans'}
          </ButtonLink>
        </Panel>
      </div>
    );
  }

  const status = STATUS[sub.status];
  const endDate = formatDate(sub.currentPeriodEnd);
  const perksLive = !sub.cancelAtPeriodEnd;

  const message =
    sub.status === 'PAST_DUE' ? (
      <Alert tone="error" title="Your last payment didn't go through">
        Stripe will try again. Update your card to keep your perks without a gap.
      </Alert>
    ) : sub.status === 'INCOMPLETE' ? (
      <Alert tone="warning" title="Your first payment still needs confirming">
        Open the billing page to approve or retry it. Perks switch on as soon as it goes through.
      </Alert>
    ) : sub.cancelAtPeriodEnd ? (
      <Alert tone="warning" title="Your plan won't renew">
        You keep everything until {endDate ?? 'the end of this billing period'}, and won&apos;t be
        charged again. You can turn renewal back on from the billing page.
      </Alert>
    ) : null;

  const action =
    sub.status === 'PAST_DUE'
      ? 'Update card'
      : sub.status === 'INCOMPLETE'
        ? 'Finish payment'
        : sub.cancelAtPeriodEnd
          ? 'Turn renewal back on'
          : 'Manage plan';

  return (
    <div className="flex flex-col gap-6">
      {message}
      {error && <Alert tone="error">{error}</Alert>}

      <Panel
        title={`${TIER_NAME[sub.tier]} plan`}
        headingLevel={3}
        actions={<StatusPill tone={status.tone}>{status.label}</StatusPill>}
        footer={
          <Button
            variant={sub.status === 'ACTIVE' && !sub.cancelAtPeriodEnd ? 'secondary' : 'primary'}
            onClick={openPortal}
            disabled={opening}
          >
            {opening && <Spinner />}
            {opening ? 'Opening Stripe…' : action}
          </Button>
        }
      >
        {endDate && (
          <dl className="mb-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
            <dt className="text-ink-2">
              {sub.cancelAtPeriodEnd
                ? 'Ends on'
                : sub.status === 'ACTIVE'
                  ? 'Renews on'
                  : 'Period ends'}
            </dt>
            <dd className="font-semibold">{endDate}</dd>
          </dl>
        )}
        <h4 className="mb-2 text-sm font-semibold">
          {perksLive ? 'Your perks' : `Perks until ${endDate ?? 'the end date'}`}
        </h4>
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {TIER_PERKS[sub.tier].map((perk) => (
            <li key={perk} className="flex gap-2.5">
              <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-ink-2" />
              {perk}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs text-ink-2">Billing is handled by Stripe. Thank you.</p>
      </Panel>
    </div>
  );
}
