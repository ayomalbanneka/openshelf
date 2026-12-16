import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { SettingsShell } from '@/components/settings/SettingsShell';

export const metadata: Metadata = { title: 'Settings' };

export default function SettingsPage() {
  return (
    <RequireAuth>
      {/* The section lives in ?section=, read with useSearchParams. */}
      <Suspense>
        <SettingsShell />
      </Suspense>
    </RequireAuth>
  );
}
