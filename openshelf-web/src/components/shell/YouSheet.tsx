'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ChevronRight, LogOut } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useAuthStore } from '@/store/auth.store';
import { Sheet } from '@/components/ui/Sheet';
import { Button, ButtonLink } from '@/components/ui/Button';
import { accountLinks } from './accountLinks';
import { Avatar } from './Avatar';
import { ThemeToggle } from './ThemeToggle';
import { LocaleSwitcher } from './LocaleSwitcher';

/** The "You" tab on phones: account, contributing and settings in one sheet. */
export function YouSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations('nav');
  const ta = useTranslations('account');
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const pathname = usePathname();

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (open) onClose();
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={user ? user.name : t('you')}
      footer={
        user ? (
          <Button
            variant="ghost"
            block
            className="text-error justify-start"
            icon={<LogOut className="size-4" aria-hidden />}
            onClick={() => {
              onClose();
              logout();
            }}
          >
            {t('signOut')}
          </Button>
        ) : undefined
      }
    >
      {user ? (
        <>
          <div className="flex items-center gap-3 px-4 py-3 border-b border-rule">
            <Avatar name={user.name} className="size-10 text-lg" />
            <p className="text-sm text-ink-2 truncate">{user.email}</p>
          </div>
          <ul className="py-1">
            {accountLinks(user.id, user.role).map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onClose}
                  className="flex min-h-12 items-center gap-3 px-4 text-base hover:bg-sunken"
                >
                  <Icon className="size-5 text-ink-2" aria-hidden />
                  <span className="flex-1">{ta(label)}</span>
                  <ChevronRight className="size-4 text-ink-2" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="flex flex-col gap-3 p-4">
          <p className="text-sm text-ink-2">{t('youSignedOut')}</p>
          <ButtonLink href="/register" block onClick={onClose}>
            {t('joinFree')}
          </ButtonLink>
          <ButtonLink
            href={`/login?next=${encodeURIComponent(pathname)}`}
            variant="secondary"
            block
            onClick={onClose}
          >
            {t('signIn')}
          </ButtonLink>
        </div>
      )}
      <div className="flex flex-col gap-4 border-t border-rule p-4">
        <ThemeToggle />
        <LocaleSwitcher id="locale-switcher-sheet" showLabel />
      </div>
    </Sheet>
  );
}
