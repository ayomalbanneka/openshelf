import type { ReactNode } from 'react';
import { VerificationBanner } from '@/components/auth/VerificationBanner';
import { SkipLink } from './SkipLink';
import { TabBar } from './TabBar';
import { TopBar } from './TopBar';

/** Skip link, top bar, one main landmark, and the phone tab bar. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <TopBar />
      <VerificationBanner />
      <main id="main" tabIndex={-1} className="flex-1 pb-tabbar outline-none">
        {children}
      </main>
      <TabBar />
    </div>
  );
}
