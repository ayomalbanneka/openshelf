'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, LogOut } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';
import { accountLinks } from './accountLinks';
import { Avatar } from './Avatar';
import { LocaleSwitcher } from './LocaleSwitcher';
import { ThemeToggle } from './ThemeToggle';

/** Desktop account menu: a disclosure button that reveals a list of links. */
export function AccountMenu() {
  const t = useTranslations('nav');
  const ta = useTranslations('account');
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Close on route change.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;
  const firstName = user.name.split(' ')[0];

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 pointer-fine:min-h-10 items-center gap-2 rounded-control pl-1 pr-2 hover:bg-sunken"
      >
        <Avatar name={user.name} />
        <span className="sr-only">{t('accountMenu')} </span>
        <span className="hidden xl:inline text-sm font-semibold max-w-32 truncate">
          {firstName}
        </span>
        <ChevronDown
          className={cn('size-4 text-ink-2 transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute right-0 top-full z-50 mt-2 w-72 rounded-control border border-rule bg-surface shadow-[0_8px_32px_rgba(0,0,0,0.12)] animate-fade"
      >
        <div className="flex items-center gap-3 border-b border-rule px-4 py-3">
          <Avatar name={user.name} className="size-10 text-lg" />
          <div className="min-w-0">
            <p className="font-semibold truncate">{user.name}</p>
            <p className="text-xs text-ink-2 truncate">{user.email}</p>
          </div>
        </div>
        <ul className="py-1">
          {accountLinks(user.id, user.role).map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex min-h-10 items-center gap-3 px-4 text-sm hover:bg-sunken"
                onClick={() => setOpen(false)}
              >
                <Icon className="size-4 text-ink-2" aria-hidden />
                {ta(label)}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-4 border-t border-rule p-4">
          <ThemeToggle />
          <LocaleSwitcher id="locale-switcher-account" showLabel />
        </div>
        <div className="border-t border-rule py-1">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="flex w-full min-h-10 items-center gap-3 px-4 text-sm text-error hover:bg-sunken"
          >
            <LogOut className="size-4" aria-hidden />
            {t('signOut')}
          </button>
        </div>
      </div>
    </div>
  );
}
