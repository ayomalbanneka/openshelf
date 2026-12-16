'use client';
import { useState } from 'react';
import Link from 'next/link';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Field, Input } from '@/components/ui/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { AuthHeader } from '@/components/auth/AuthParts';
import { AuthSplit } from '@/components/auth/AuthSplit';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      setFieldError('Enter the email address you signed up with');
      document.getElementById('email')?.focus();
      return;
    }
    setLoading(true);
    setFieldError('');
    setError('');
    try {
      await http.post('/auth/forgot-password', { email: value });
      setSentTo(value);
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't send the code. Try again in a minute."));
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return (
      <AuthSplit>
        <AuthHeader eyebrow="Step 2 of 2" title="Check your inbox">
          If <strong className="text-ink">{sentTo}</strong> has an account, we&apos;ve sent it a
          six-digit code. It can take a minute; check spam too.
        </AuthHeader>
        <ButtonLink href={`/reset-password?email=${encodeURIComponent(sentTo)}`} block>
          Enter the code
        </ButtonLink>
        <p className="mt-5 text-sm text-ink-2">
          Wrong address?{' '}
          <button
            type="button"
            className="prose-link font-semibold text-ink"
            onClick={() => setSentTo(null)}
          >
            Use a different email
          </button>
        </p>
      </AuthSplit>
    );
  }

  return (
    <AuthSplit>
      <AuthHeader eyebrow="Step 1 of 2" title="Reset your password">
        Enter the email you signed up with and we&apos;ll send you a code.
      </AuthHeader>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Email" id="email" error={fieldError}>
          <Input
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Button type="submit" block disabled={loading}>
          {loading && <Spinner />}
          {loading ? 'Sending…' : 'Send code'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink-2">
        Remembered it?{' '}
        <Link href="/login" className="prose-link font-semibold text-ink">
          Sign in
        </Link>
      </p>
    </AuthSplit>
  );
}
