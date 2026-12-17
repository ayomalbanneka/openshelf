import type { ReactNode } from 'react';

/**
 * The form column, plus a panel beside it from 1024 px: a looping illustration
 * and a few lines about the step. The form sits in the same place on every
 * auth screen, so moving between them doesn't make the page jump. On phones
 * the panel is left out and the form comes first.
 */
export function AuthSplit({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="grid items-start gap-16 lg:grid-cols-[26rem_minmax(0,1fr)]">
      <div className="w-full max-w-[26rem]">{children}</div>
      {aside && <aside className="hidden text-ink-2 lg:block">{aside}</aside>}
    </div>
  );
}

/** The side panel: illustration on a sunken card, then the words. */
export function AuthAside({ scene, children }: { scene: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-8">
      <div className="rise-in overflow-hidden rounded-[14px] border border-rule bg-sunken px-6 py-6 [&_svg]:mx-auto [&_svg]:max-h-[17rem]">
        {scene}
      </div>
      <div className="max-w-[36ch] text-sm">{children}</div>
    </div>
  );
}

/** Title line inside an AuthAside. */
export function AsideTitle({ children }: { children: ReactNode }) {
  return <p className="font-display text-xl font-semibold text-ink">{children}</p>;
}

/** Why sign up, without numbers we can't back up. */
export function AccountBenefits() {
  return (
    <div>
      <AsideTitle>Reading never needs an account.</AsideTitle>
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
