'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useRef, useState } from 'react';
import { LogIn, Search, Upload, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useAuthStore } from '@/store/auth.store';
import { useHydrated } from '@/hooks/useHydrated';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { ButtonLink } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/utils';
import { AccountMenu } from './AccountMenu';
import { HeaderSearch, type HeaderSearchHandle } from './HeaderSearch';
import { PRIMARY_NAV, isCurrent } from './nav';
import { Wordmark } from './Wordmark';
import { LocaleSwitcher } from './LocaleSwitcher';

// Search has its own field in the top bar, so it isn't repeated as a tab here.
const TOP_TABS = PRIMARY_NAV.filter((i) => i.href !== '/search');

/**
 * Solid paper bar with a bottom rule.
 * Phone (<640): wordmark and notifications only; the tab bar does the rest.
 * Tablet (640–1023): inline tabs, search collapses to an icon that expands.
 * Desktop (1024+): tabs, permanent search field (press /), Upload, avatar menu.
 */
export function TopBar() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const hydrated = useHydrated();
  const signedIn = hydrated && Boolean(user);
  const [searchOpen, setSearchOpen] = useState(false);
  const tabletSearch = useRef<HeaderSearchHandle>(null);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setSearchOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-14 max-w-[80rem] items-center gap-2 px-4 sm:px-6 lg:gap-3 lg:px-8 xl:gap-6">
        <Link
          href={signedIn ? '/browse' : '/'}
          className={cn('shrink-0 rounded-control py-2', searchOpen && 'max-lg:hidden')}
        >
          <Wordmark />
          <span className="sr-only">, {t('home')}</span>
        </Link>

        {/* Inline tabs from 640 px */}
        <nav
          aria-label={t('main')}
          className={cn(
            'hidden sm:flex items-stretch self-stretch',
            searchOpen && 'max-lg:sm:hidden'
          )}
        >
          <ul className="flex items-stretch">
            {TOP_TABS.map((item) => {
              const current = isCurrent(pathname, item);
              return (
                <li key={item.href} className="flex">
                  <Link
                    href={item.href}
                    aria-current={current ? 'page' : undefined}
                    className={cn(
                      'relative flex items-center whitespace-nowrap px-2 text-sm font-semibold text-ink-2 hover:text-ink xl:px-3',
                      current && 'text-ink'
                    )}
                  >
                    {t(item.label)}
                    {current && (
                      <span
                        aria-hidden
                        className="absolute inset-x-2 bottom-0 h-1 bg-highlight xl:inset-x-3"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex-1" />

        {/* Desktop: permanent search field */}
        <Suspense fallback={<div className="hidden lg:block min-w-[8rem] w-[22rem] h-10" />}>
          <HeaderSearch
            showShortcut
            className="hidden lg:flex min-w-[8rem] w-[22rem] xl:w-[26rem]"
          />
        </Suspense>

        {/* Tablet: icon that expands into a field */}
        {searchOpen ? (
          <div className="hidden sm:flex lg:hidden flex-1 items-center gap-2">
            <Suspense>
              <HeaderSearch
                ref={tabletSearch}
                className="flex-1"
                onSubmitted={() => setSearchOpen(false)}
                onEscape={() => setSearchOpen(false)}
              />
            </Suspense>
            <IconButton label={t('closeSearch')} onClick={() => setSearchOpen(false)}>
              <X className="size-5" aria-hidden />
            </IconButton>
          </div>
        ) : (
          <IconButton
            label={t('openSearch')}
            className="hidden sm:inline-flex lg:hidden"
            onClick={() => {
              setSearchOpen(true);
              requestAnimationFrame(() => tabletSearch.current?.focus());
            }}
          >
            <Search className="size-5" aria-hidden />
          </IconButton>
        )}

        <div className={cn('flex items-center gap-1', searchOpen && 'max-lg:sm:hidden')}>
          {signedIn && (
            <ButtonLink
              href="/upload"
              variant="secondary"
              size="sm"
              className="hidden lg:inline-flex"
              icon={<Upload className="size-4" aria-hidden />}
            >
              <span className="sr-only xl:not-sr-only">{t('upload')}</span>
            </ButtonLink>
          )}

          <LocaleSwitcher className="hidden lg:flex" />

          <NotificationBell />

          {signedIn ? (
            <div className="hidden sm:block">
              <AccountMenu />
            </div>
          ) : (
            hydrated && (
              <div className="hidden sm:flex items-center gap-2">
                <LocaleSwitcher id="locale-switcher-compact" compact className="lg:hidden" />
                <Link
                  href="/login"
                  className="flex min-h-11 min-w-11 pointer-fine:min-h-10 items-center justify-center whitespace-nowrap rounded-control px-2 text-sm font-semibold hover:bg-sunken md:px-3"
                >
                  <LogIn className="size-5 md:hidden" aria-hidden />
                  <span className="sr-only md:not-sr-only">{t('signIn')}</span>
                </Link>
                <ButtonLink
                  href="/register"
                  size="sm"
                  className="hidden lg:inline-flex whitespace-nowrap"
                >
                  {t('joinFree')}
                </ButtonLink>
              </div>
            )
          )}
        </div>
      </div>
    </header>
  );
}
