import { RequireAuth } from '@/components/auth/RequireAuth';
import { ContributorDashboard } from '@/components/contributor/ContributorDashboard';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return (
    <RequireAuth>
      <ContributorDashboard />
    </RequireAuth>
  );
}
