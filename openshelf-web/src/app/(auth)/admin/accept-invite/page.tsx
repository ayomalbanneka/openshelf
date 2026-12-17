'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Field, Input } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { AuthHeader, PasswordInput } from '@/components/auth/AuthParts';
import { AsideTitle, AuthAside, AuthSplit } from '@/components/auth/AuthSplit';
import { StaffScene } from '@/components/illustrations/AuthScenes';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { usePwnedCheck } from '@/components/auth/usePwnedCheck';

type Errors = Partial<Record<'name' | 'password', string>>;

function AcceptInvite() {
  const token = useSearchParams().get('token');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState('');
  const { pwned, checking } = usePwnedCheck(password);

  if (!token) {
    return (
      <AuthSplit>
        <AuthHeader eyebrow="Staff invite" title="This invite link is incomplete">
          The link is missing its token, which usually means it was cut off when copied. Open it
          straight from the email, or ask an admin to send a new invite.
        </AuthHeader>
        <ButtonLink href="/admin/login" variant="secondary">
          Go to staff sign-in
        </ButtonLink>
      </AuthSplit>
    );
  }

  if (done) {
    return (
      <AuthSplit>
        <AuthHeader eyebrow="Staff invite" title="Your staff account is ready">
          Sign in with your email and the password you just chose. We&apos;ll email you a code as
          the second step.
        </AuthHeader>
        <ButtonLink href="/admin/login" block>
          Go to staff sign-in
        </ButtonLink>
      </AuthSplit>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 2) next.name = 'Enter your name (at least 2 characters)';
    if (password.length < 8) next.password = 'Use at least 8 characters';
    else if (pwned)
      next.password = 'This password has appeared in a data breach. Choose a different one.';
    setErrors(next);
    const first = (['name', 'password'] as const).find((k) => next[k]);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    setLoading(true);
    setError('');
    try {
      await http.post('/auth/accept-invite', { token, name: name.trim(), password });
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err, 'This invite has expired or was already used.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplit
      aside={
        <AuthAside scene={<StaffScene />}>
          <AsideTitle>How staff sign in</AsideTitle>
          <p className="mt-2">
            Every time: your email and this password, then a six-digit code we email you. Use a
            password you don&apos;t use anywhere else.
          </p>
        </AuthAside>
      }
    >
      <AuthHeader eyebrow="Staff invite" title="Set up your staff account">
        You&apos;ve been invited to help run OpenShelf. Choose your name and a password.
      </AuthHeader>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {error && (
          <Alert tone="error" title="Couldn't accept the invite">
            {error} Ask an admin to send a new one.
          </Alert>
        )}
        <Field
          label="Name"
          id="name"
          hint="Other staff see this in the audit log."
          error={errors.name}
        >
          <Input
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <div className="flex flex-col gap-2">
          <Field
            label="Password"
            id="password"
            hint="At least 8 characters; longer is better."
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
        <Button type="submit" block disabled={loading || pwned === true}>
          {loading && <Spinner />}
          {loading ? 'Setting up…' : 'Create staff account'}
        </Button>
      </form>
    </AuthSplit>
  );
}

// useSearchParams needs a Suspense boundary or the production build fails.
export default function AcceptInvitePage() {
  return (
    <Suspense>
      <AcceptInvite />
    </Suspense>
  );
}
