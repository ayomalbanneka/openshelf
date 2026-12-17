'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Field } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { AuthHeader, CodeInput } from '@/components/auth/AuthParts';
import { AsideTitle, AuthAside, AuthSplit } from '@/components/auth/AuthSplit';
import { MailScene } from '@/components/illustrations/AuthScenes';

const RESEND_WAIT = 30; // seconds before "Send another" comes back

function VerifyEmail() {
  const { user, setUser } = useAuthStore();
  const router = useRouter();
  const params = useSearchParams();
  const from = params.get('from');

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resentAt, setResentAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (user?.isEmailVerified) router.replace('/browse');
  }, [user, router]);

  // Tick once a second while the resend button is waiting.
  useEffect(() => {
    if (!resentAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [resentAt]);
  const wait = resentAt ? Math.max(0, RESEND_WAIT - Math.floor((now - resentAt) / 1000)) : 0;

  const verify = async (value: string) => {
    if (value.length !== 6) {
      setError('Enter all six digits of the code');
      document.getElementById('code')?.focus();
      return;
    }
    setLoading(true);
    setError('');
    try {
      await http.post('/auth/verify-email', { code: value });
      if (user) setUser({ ...user, isEmailVerified: true });
      router.replace(from === 'upload' ? '/upload' : '/browse');
    } catch (err) {
      setError(getErrorMessage(err, 'That code is wrong or has expired.'));
      setCode('');
      document.getElementById('code')?.focus();
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setError('');
    try {
      await http.post('/auth/resend-code');
      setResentAt(Date.now());
      setNow(Date.now());
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't send a new code. Try again in a minute."));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthSplit
      aside={
        <AuthAside scene={<MailScene />}>
          <AsideTitle>Why we ask</AsideTitle>
          <p className="mt-2">
            A confirmed address is how you get back in if you forget your password, and it lets you
            comment, review and upload. Reading works either way.
          </p>
          <p className="mt-3">The code expires after 30 minutes. Asking again sends a new one.</p>
        </AuthAside>
      }
    >
      {from === 'upload' && (
        <Alert tone="info" className="mb-6">
          Confirm your email first, then you can upload.
        </Alert>
      )}
      <AuthHeader title="Confirm your email">
        We sent a six-digit code to{' '}
        {user?.email ? <strong className="text-ink">{user.email}</strong> : 'your email address'}.
      </AuthHeader>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          verify(code);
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
              // Submit as soon as the sixth digit lands (typed, pasted or autofilled).
              if (v.length === 6 && !loading) verify(v);
            }}
          />
        </Field>
        <Button type="submit" block disabled={loading}>
          {loading && <Spinner />}
          {loading ? 'Checking…' : 'Confirm email'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink-2" aria-live="polite">
        {resentAt && wait > 0 ? (
          <>New code sent. You can ask for another in {wait} s.</>
        ) : (
          <>
            Nothing arrived?{' '}
            <button
              type="button"
              onClick={resend}
              disabled={resending}
              className="prose-link font-semibold text-ink disabled:opacity-60"
            >
              {resending ? 'Sending…' : 'Send another code'}
            </button>
          </>
        )}
      </p>
    </AuthSplit>
  );
}

// useSearchParams needs a Suspense boundary or the production build fails.
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmail />
    </Suspense>
  );
}
