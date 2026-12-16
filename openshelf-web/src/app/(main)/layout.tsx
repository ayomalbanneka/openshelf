import { AppShell } from '@/components/shell/AppShell';

// Staff pages share the site header and account menu; admin/layout.tsx adds the section nav.
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
