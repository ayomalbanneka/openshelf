import Link from 'next/link';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';
import { OAuthButtons } from '@/components/auth/OAuthButtons';
import { AuthHeader, OrDivider } from '@/components/auth/AuthParts';
import { AccountBenefits, AuthSplit } from '@/components/auth/AuthSplit';

export const metadata: Metadata = { title: 'Sign in · OpenShelf' };

export default function LoginPage() {
  return (
    <AuthSplit aside={<AccountBenefits />}>
      <AuthHeader title="Sign in">
        New here?{' '}
        <Link href="/register" className="prose-link font-semibold text-ink">
          Create a free account
        </Link>
      </AuthHeader>

      <OAuthButtons />
      <OrDivider />
      {/* useSearchParams (?next, ?error) needs a Suspense boundary. */}
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthSplit>
  );
}
