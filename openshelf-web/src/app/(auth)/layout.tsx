import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Wordmark } from '@/components/shell/Wordmark';
import { SkipLink } from '@/components/shell/SkipLink';

/*
 * Sign-in, sign-up, password reset, email verification and staff sign-in all
 * share this frame: the wordmark, a way back to reading (which never needs an
 * account), and the form in one column at the same place on every screen, so
 * moving from "Sign in" to "Forgot password" doesn't make the page jump.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <SkipLink />
      <header className="border-b border-rule">
        <div className="mx-auto flex h-14 w-full max-w-[64rem] items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="OpenShelf home" className="-mx-1 rounded-control px-1 py-2">
            <Wordmark />
          </Link>
          <Link
            href="/browse"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-sm font-semibold text-ink-2 hover:text-ink"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to the library
          </Link>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 px-4 py-10 outline-none sm:px-6 sm:py-16">
        <div className="mx-auto w-full max-w-[64rem]">{children}</div>
      </main>
    </div>
  );
}
