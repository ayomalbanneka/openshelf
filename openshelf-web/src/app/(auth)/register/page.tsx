import Link from 'next/link';
import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { OAuthButtons } from '@/components/auth/OAuthButtons';
import { AuthHeader, OrDivider } from '@/components/auth/AuthParts';
import { AccountBenefits, AuthAside, AuthSplit } from '@/components/auth/AuthSplit';
import { ShelfScene } from '@/components/illustrations/AuthScenes';

export const metadata: Metadata = { title: 'Create an account · OpenShelf' };

export default function RegisterPage() {
  return (
    <AuthSplit
      aside={
        <AuthAside scene={<ShelfScene />}>
          <AccountBenefits />
        </AuthAside>
      }
    >
      <AuthHeader title="Create an account">
        Free, and it stays free. Already have one?{' '}
        <Link href="/login" className="prose-link font-semibold text-ink">
          Sign in
        </Link>
      </AuthHeader>

      <OAuthButtons verb="Sign up" />
      <OrDivider />
      <RegisterForm />
    </AuthSplit>
  );
}
