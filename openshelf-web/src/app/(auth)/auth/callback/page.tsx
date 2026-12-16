'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { Spinner } from '@/components/ui/Spinner';

function OAuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const error = searchParams.get('error');
    if (error) {
      const message =
        error === 'account_exists'
          ? 'An account with that email already exists. Please log in with your password.'
          : 'Sign-in failed. Please try again.';
      router.replace(`/login?error=${encodeURIComponent(message)}`);
      return;
    }

    fetchMe()
      .then(() => router.replace('/browse'))
      .catch(() => router.replace('/login?error=Sign-in%20failed.%20Please%20try%20again.'));
  }, [router, searchParams, fetchMe]);

  return <SigningIn />;
}

function SigningIn() {
  return (
    <div role="status" className="flex max-w-[26rem] items-center gap-3 py-16 text-ink-2">
      <Spinner className="size-5" />
      <p className="text-base">Signing you in…</p>
    </div>
  );
}

// useSearchParams needs a Suspense boundary or the production build fails.
export default function OAuthCallbackPage() {
  return (
    <Suspense fallback={<SigningIn />}>
      <OAuthCallback />
    </Suspense>
  );
}
