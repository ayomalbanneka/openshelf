'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { PRIMARY_NAV, YOU_ICON, isCurrent } from './nav';
import { YouSheet } from './YouSheet';

const ITEM =
  'relative flex flex-1 flex-col items-center justify-center gap-0.5 min-w-0 text-micro font-semibold text-ink-2';

/** Fixed bottom tab bar on phones (under 640 px). */
export function TabBar() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [youOpen, setYouOpen] = useState(false);
  const youActive = ['/user', '/settings', '/upload', '/support', '/dashboard'].some((p) =>
    pathname.startsWith(p)
  );

  return (
    <>
      <nav
        aria-label={t('main')}
        className="sm:hidden fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="flex h-14">
          {PRIMARY_NAV.map((item) => {
            const current = isCurrent(pathname, item);
            const Icon = item.icon;
            return (
              <li key={item.href} className="flex min-w-0 flex-1">
                <Link
                  href={item.href}
                  aria-current={current ? 'page' : undefined}
                  className={cn(ITEM, current && 'text-ink')}
                >
                  {current && (
                    <span aria-hidden className="absolute inset-x-4 top-0 h-1 bg-highlight" />
                  )}
                  <Icon
                    className="size-[1.375rem]"
                    strokeWidth={current ? 2.25 : 1.75}
                    aria-hidden
                  />
                  <span className="max-w-full truncate px-0.5">{t(`tabs.${item.label}`)}</span>
                </Link>
              </li>
            );
          })}
          <li className="flex min-w-0 flex-1">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={youOpen}
              onClick={() => setYouOpen(true)}
              className={cn(ITEM, youActive && 'text-ink')}
            >
              {youActive && (
                <span aria-hidden className="absolute inset-x-4 top-0 h-1 bg-highlight" />
              )}
              <YOU_ICON
                className="size-[1.375rem]"
                strokeWidth={youActive ? 2.25 : 1.75}
                aria-hidden
              />
              <span className="max-w-full truncate px-0.5">{t('tabs.you')}</span>
            </button>
          </li>
        </ul>
      </nav>
      <YouSheet open={youOpen} onClose={() => setYouOpen(false)} />
    </>
  );
}
