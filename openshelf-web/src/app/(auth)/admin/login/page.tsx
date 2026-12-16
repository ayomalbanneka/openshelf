'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Field, Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { AuthHeader, CodeInput, PasswordInput } from '@/components/auth/AuthParts';
import { AuthSplit } from '@/components/auth/AuthSplit';

function StaffNote() {
  return (
    <div className="max-w-[32ch] text-sm">
      <p className="font-display text-xl font-semibold text-ink">Two steps, every time.</p>
      <p className="mt-2">
        Your password, then a six-digit code we email you. Staff accounts can publish, remove and
        ban, so a password alone isn&apos;t enough.
      </p>
      <p className="mt-4">
        Readers and contributors sign in{' '}
        <Link href="/login" className="prose-link font-semibold text-ink">
          here instead
        </Link>
        .
      </p>
    </div>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [step, setStep] = useState<'credentials' | 'code'>('credentials');
  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submitCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your staff email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await http.post('/auth/admin/login', { email: email.trim(), password });
      setUserId(data.userId);
      setStep('code');
    } catch (err) {
      setError(getErrorMessage(err, "That email and password don't match a staff account."));
    } finally {
      setLoading(false);
    }
  };

  const submitCode = async (value: string) => {
    if (value.length !== 6) {
      setError('Enter all six digits of the code.');
      document.getElementById('code')?.focus();
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await http.post('/auth/admin/verify', { userId, code: value });
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      setUser(data.user);
      router.replace('/admin');
    } catch (err) {
      setError(getErrorMessage(err, 'That code is wrong or has expired.'));
      setCode('');
      document.getElementById('code')?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplit aside={<StaffNote />}>
      {step === 'credentials' ? (
        <>
          <AuthHeader eyebrow="Staff · step 1 of 2" title="Staff sign-in">
            For moderators and admins.
          </AuthHeader>
          <form onSubmit={submitCredentials} noValidate className="flex flex-col gap-5">
            {error && <Alert tone="error">{error}</Alert>}
            <Field label="Staff email" id="email">
              <Input
                type="email"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field label="Password" id="password">
              <PasswordInput
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <Button type="submit" block disabled={loading}>
              {loading && <Spinner />}
              {loading ? 'Checking…' : 'Continue'}
            </Button>
          </form>
        </>
      ) : (
        <>
          <AuthHeader eyebrow="Staff · step 2 of 2" title="Enter your code">
            We emailed a six-digit code to <strong className="text-ink">{email}</strong>.
          </AuthHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCode(code);
            }}
            noValidate
            className="flex flex-col gap-5"
          >
            <Field label="Six-digit code" id="code" error={error}>
              <CodeInput
                value={code}
                autoFocus
                onChange={(v) => {
                  setCode(v);
                  if (v.length === 6 && !loading) submitCode(v);
                }}
              />
            </Field>
            <Button type="submit" block disabled={loading}>
              {loading && <Spinner />}
              {loading ? 'Checking…' : 'Sign in'}
            </Button>
          </form>
          <p className="mt-6 text-sm text-ink-2">
            Wrong account?{' '}
            <button
              type="button"
              className="prose-link font-semibold text-ink"
              onClick={() => {
                setStep('credentials');
                setCode('');
                setError('');
              }}
            >
              Start again
            </button>
          </p>
        </>
      )}
    </AuthSplit>
  );
}
