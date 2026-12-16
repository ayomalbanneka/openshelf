'use client';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'next/navigation';
import { http } from '@/lib/api';
import Link from 'next/link';
import { AlertTriangle, X } from 'lucide-react';

export function VerificationBanner() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Only show for logged-in, unverified users
  if (!user || user.isEmailVerified || dismissed) return null;

  const handleResend = async () => {
    setSending(true);
    try {
      await http.post('/auth/resend-code');
      setSent(true);
      router.push('/verify-email');
    } catch {
      // silently fail
    } finally {
      setSending(false);
    }
  };

  return (
    <div role="status" className="border-b border-rule bg-sunken">
      <div className="mx-auto flex max-w-[80rem] flex-wrap items-center gap-x-4 gap-y-1 border-l-4 border-highlight px-4 py-2 sm:px-6 lg:px-8">
        <p className="flex flex-1 items-center gap-2 text-sm">
          <AlertTriangle className="size-4 shrink-0 text-type-exam" aria-hidden />
          Verify your email to save resources, review and comment.
        </p>
        <div className="flex items-center gap-1">
          <Link href="/verify-email" className="prose-link px-2 py-2 text-sm font-semibold">
            Enter code
          </Link>
          <button
            type="button"
            onClick={handleResend}
            disabled={sending || sent}
            className="px-2 py-2 text-sm font-semibold underline underline-offset-3 disabled:opacity-50"
          >
            {sending ? 'Sending…' : sent ? 'Sent' : 'Resend code'}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="inline-flex size-11 pointer-fine:size-9 items-center justify-center rounded-control text-ink-2 hover:bg-paper"
            aria-label="Dismiss"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
