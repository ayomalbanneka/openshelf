'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useRef, useState } from 'react';
import { Search, Upload, X } from 'lucide-react';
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

// Search has its own field in the top bar, so it isn't repeated as a tab here.
const TOP_TABS = PRIMARY_NAV.filter((i) => i.href !== '/search');

/**
 * Solid paper bar with a bottom rule.
 * Phone (<640): wordmark and notifications only; the tab bar does the rest.
 * Tablet (640–1023): inline tabs, search collapses to an icon that expands.
 * Desktop (1024+): tabs, permanent search field (press /), Upload, avatar menu.
 */
export function TopBar() {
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
      <div className="mx-auto flex h-14 max-w-[80rem] items-center gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">
        <Link
          href={signedIn ? '/browse' : '/'}
          className={cn('shrink-0 rounded-control py-2', searchOpen && 'max-lg:hidden')}
        >
          <Wordmark />
          <span className="sr-only">, home</span>
        </Link>

        {/* Inline tabs from 640 px */}
        <nav
          aria-label="Main"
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
                      'relative flex items-center px-3 text-sm font-semibold text-ink-2 hover:text-ink',
                      current && 'text-ink'
                    )}
                  >
                    {item.label}
                    {current && (
                      <span aria-hidden className="absolute inset-x-3 bottom-0 h-1 bg-highlight" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex-1" />

        {/* Desktop: permanent search field */}
        <Suspense fallback={<div className="hidden lg:block w-[22rem] h-10" />}>
          <HeaderSearch showShortcut className="hidden lg:flex w-[22rem] xl:w-[26rem]" />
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
            <IconButton label="Close search" onClick={() => setSearchOpen(false)}>
              <X className="size-5" aria-hidden />
            </IconButton>
          </div>
        ) : (
          <IconButton
            label="Search"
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
              Upload
            </ButtonLink>
          )}

          <NotificationBell />

          {signedIn ? (
            <div className="hidden sm:block">
              <AccountMenu />
            </div>
          ) : (
            hydrated && (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/login"
                  className="flex min-h-11 pointer-fine:min-h-10 items-center rounded-control px-3 text-sm font-semibold hover:bg-sunken"
                >
                  Sign in
                </Link>
                <ButtonLink href="/register" size="sm">
                  Join free
                </ButtonLink>
              </div>
            )
          )}
        </div>
      </div>
    </header>
  );
}
