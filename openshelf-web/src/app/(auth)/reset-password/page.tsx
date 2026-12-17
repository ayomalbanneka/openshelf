'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Field, Input } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { AuthHeader, CodeInput, PasswordInput } from '@/components/auth/AuthParts';
import { AsideTitle, AuthAside, AuthSplit } from '@/components/auth/AuthSplit';
import { UnlockScene } from '@/components/illustrations/AuthScenes';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { usePwnedCheck } from '@/components/auth/usePwnedCheck';

type Errors = Partial<Record<'email' | 'code' | 'password', string>>;

/** One form: email (filled in from the previous step), code, new password. */
function ResetPassword() {
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get('email') ?? '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const { pwned, checking } = usePwnedCheck(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Enter the email the code was sent to';
    if (code.length !== 6) next.code = 'Enter all six digits of the code';
    if (password.length < 8) next.password = 'Use at least 8 characters';
    else if (pwned)
      next.password = 'This password has appeared in a data breach. Choose a different one.';
    setErrors(next);
    const first = (['email', 'code', 'password'] as const).find((k) => next[k]);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }

    setLoading(true);
    setError('');
    try {
      await http.post('/auth/reset-password', { email: email.trim(), code, newPassword: password });
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err, 'That code is wrong or has expired.'));
      setCode('');
      document.getElementById('code')?.focus();
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <AuthSplit
        aside={
          <AuthAside scene={<UnlockScene />}>
            <AsideTitle>You&apos;re back in.</AsideTitle>
          </AuthAside>
        }
      >
        <AuthHeader title="Password changed">
          You can sign in with your new password now.
        </AuthHeader>
        <ButtonLink href="/login" block>
          Sign in
        </ButtonLink>
      </AuthSplit>
    );
  }

  return (
    <AuthSplit
      aside={
        <AuthAside scene={<UnlockScene />}>
          <AsideTitle>Pick one you don&apos;t use anywhere else.</AsideTitle>
          <p className="mt-2">
            A short sentence you&apos;ll remember beats a jumble of symbols. We check new passwords
            against known data breaches, without the password itself ever leaving your browser.
          </p>
        </AuthAside>
      }
    >
      <AuthHeader eyebrow="Step 2 of 2" title="Choose a new password">
        Enter the code from the email, then your new password.
      </AuthHeader>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {error && (
          <Alert
            tone="error"
            title="Couldn't reset your password"
            action={
              <Link href="/forgot-password" className="text-sm font-semibold underline">
                Send a new code
              </Link>
            }
          >
            {error}
          </Alert>
        )}

        <Field label="Email" id="email" error={errors.email}>
          <Input
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <Field label="Six-digit code" id="code" error={errors.code}>
          <CodeInput value={code} onChange={setCode} />
        </Field>

        <div className="flex flex-col gap-2">
          <Field
            label="New password"
            id="password"
            hint="At least 8 characters."
            error={errors.password}
          >
            <PasswordInput
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <PasswordStrength password={password} pwned={pwned} checking={checking} />
        </div>

        <Button type="submit" block disabled={loading}>
          {loading && <Spinner />}
          {loading ? 'Saving…' : 'Save new password'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink-2">
        No code?{' '}
        <Link href="/forgot-password" className="prose-link font-semibold text-ink">
          Send another
        </Link>
      </p>
    </AuthSplit>
  );
}

// useSearchParams needs a Suspense boundary or the production build fails.
export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  );
}
