import type { ReactNode } from 'react';

/**
 * The form column, plus an optional note beside it from 1024 px. The column
 * sits in the same place whether or not there's a note.
 */
export function AuthSplit({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="grid items-start gap-16 lg:grid-cols-[26rem_minmax(0,1fr)]">
      <div className="w-full max-w-[26rem]">{children}</div>
      {aside && (
        <aside className="hidden border-l border-rule pl-12 pt-14 text-ink-2 lg:block">
          {aside}
        </aside>
      )}
    </div>
  );
}

/** Why sign up, without numbers we can't back up. */
export function AccountBenefits() {
  return (
    <div className="max-w-[30ch]">
      <p className="font-display text-xl font-semibold text-ink">Reading never needs an account.</p>
      <p className="mt-2 text-sm">An account lets you:</p>
      <ul className="mt-4 flex flex-col gap-3 text-sm">
        {[
          'Save books and papers to your library',
          'Open a PDF at the page you left it',
          'Join clubs and talk about what you read',
          'Upload resources for other students',
        ].map((t) => (
          <li key={t} className="flex gap-3">
            <span aria-hidden className="mt-2 h-px w-4 shrink-0 bg-ink-2" />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
