import { AppShell } from '@/components/shell/AppShell';
import { LandingPage } from '@/components/landing/LandingPage';
import { SignedInRedirect } from '@/components/landing/SignedInRedirect';
import { SiteFooter } from '@/components/landing/SiteFooter';

export default function HomePage() {
  return (
    <AppShell footer={<SiteFooter />}>
      <SignedInRedirect />
      <LandingPage />
    </AppShell>
  );
}
