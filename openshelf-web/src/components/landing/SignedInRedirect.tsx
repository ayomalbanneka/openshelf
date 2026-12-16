'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

/** Signed-in visitors skip the pitch and go to Browse, with Continue reading on top. */
export function SignedInRedirect() {
  const router = useRouter();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const user = useAuthStore((s) => s.user);
  useEffect(() => {
    if (hasHydrated && user) router.replace('/browse');
  }, [hasHydrated, user, router]);
  return null;
}
