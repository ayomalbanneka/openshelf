'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useHydrated } from '@/hooks/useHydrated';

// This component wraps protected pages and redirects unauthenticated users to the login page.
export function RequireAuth({
  children,
  requireVerified = false,
}: {
  children: React.ReactNode;
  requireVerified?: boolean;
}) {
  const { user } = useAuthStore();
  const storeHydrated = useAuthStore((s) => s.hasHydrated);
  const router = useRouter();
  const pathname = usePathname();
  const reactHydrated = useHydrated();
  const ready = reactHydrated && storeHydrated;

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      // Come back here after signing in.
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (requireVerified && !user.isEmailVerified) {
      router.replace('/verify-email?from=upload');
    }
  }, [ready, user, requireVerified, router, pathname]);

  if (!ready) return null;
  if (!user) return null;
  if (requireVerified && !user.isEmailVerified) return null;

  return <>{children}</>;
}
