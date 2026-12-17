import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Wordmark } from '@/components/shell/Wordmark';
import { LocaleSwitcher } from '@/components/shell/LocaleSwitcher';
import { REPO_URL } from './data';

const LINKS = [
  { href: '/browse', label: 'browse' },
  { href: '/search', label: 'search' },
  { href: '/clubs', label: 'clubs' },
  { href: '/upload', label: 'contribute' },
  { href: '/support', label: 'support' },
] as const;

export function SiteFooter() {
  const t = useTranslations('footer');
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex max-w-[80rem] flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6 lg:px-8">
        <div className="max-w-sm">
          <Wordmark />
          <p className="mt-3 text-sm text-ink-2">{t('tagline')}</p>
          <LocaleSwitcher id="locale-switcher-footer" className="mt-4" />
        </div>
        <nav aria-label={t('label')}>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm sm:grid-cols-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="inline-flex min-h-11 pointer-fine:min-h-8 items-center hover:underline underline-offset-3"
                >
                  {t(l.label)}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={REPO_URL}
                className="inline-flex min-h-11 pointer-fine:min-h-8 items-center hover:underline underline-offset-3"
              >
                {t('source')}
              </a>
            </li>
            <li>
              <a
                href={`${REPO_URL}/blob/main/CHANGELOG.md`}
                className="inline-flex min-h-11 pointer-fine:min-h-8 items-center hover:underline underline-offset-3"
              >
                {t('changelog')}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
