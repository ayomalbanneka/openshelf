'use client';
import { usePathname } from 'next/navigation';
import { AppShell } from '@/components/shell/AppShell';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Admin keeps its own sidebar layout for now.
  if (pathname.startsWith('/admin')) {
    return (
      <main id="main" className="min-h-dvh">
        {children}
      </main>
    );
  }
  return <AppShell>{children}</AppShell>;
}
