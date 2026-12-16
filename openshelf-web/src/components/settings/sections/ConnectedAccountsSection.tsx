'use client';
import { useAuthStore } from '@/store/auth.store';
import { Panel } from '@/components/ui/Panel';
import { StatusPill } from '@/components/ui/StatusPill';

const PROVIDERS = [
  { id: 'GOOGLE', label: 'Google' },
  { id: 'GITHUB', label: 'GitHub' },
] as const;

export function ConnectedAccountsSection() {
  const { user } = useAuthStore();
  return (
    <div className="flex flex-col gap-4">
      <Panel flush>
        <ul className="divide-y divide-rule">
          {PROVIDERS.map((p) => {
            const connected = user?.oauthProvider === p.id;
            return (
              <li
                key={p.id}
                className="flex min-h-16 items-center justify-between gap-4 px-4 sm:px-5"
              >
                <div>
                  <p className="font-semibold">{p.label}</p>
                  <p className="text-sm text-ink-2">
                    {connected ? 'You sign in with this account.' : 'Not linked.'}
                  </p>
                </div>
                <StatusPill tone={connected ? 'success' : 'neutral'}>
                  {connected ? 'Connected' : 'Not connected'}
                </StatusPill>
              </li>
            );
          })}
        </ul>
      </Panel>
      <p className="text-sm text-ink-2">
        Accounts are linked by email address. To use Google or GitHub, sign out, then choose it on
        the sign-in page with the same email as this account.
      </p>
    </div>
  );
}
