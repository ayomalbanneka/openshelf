'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { Container } from '@/components/ui/Container';
import { Avatar } from '@/components/shell/Avatar';
import { ProfileSection } from './sections/ProfileSection';
import { ConnectedAccountsSection } from './sections/ConnectedAccountsSection';
import { SecuritySection } from './sections/SecuritySection';
import { NotificationsSection } from './sections/NotificationsSection';
import { SubscriptionSection } from './sections/SubscriptionSection';
import { AppearanceSection } from './sections/AppearanceSection';

const SECTIONS = [
  {
    id: 'profile',
    label: 'Profile',
    summary: 'Name, photo, bio',
    intro: 'What other people see on your profile, uploads and comments.',
    Component: ProfileSection,
  },
  {
    id: 'security',
    label: 'Password and security',
    summary: 'Password, deleting your account',
    intro: 'Change your password, or delete your account.',
    Component: SecuritySection,
  },
  {
    id: 'connected',
    label: 'Connected accounts',
    summary: 'Google, GitHub',
    intro: 'Accounts you can use to sign in.',
    Component: ConnectedAccountsSection,
  },
  {
    id: 'notifications',
    label: 'Notifications',
    summary: 'What we tell you about',
    intro: 'Choose which notifications you get in OpenShelf.',
    Component: NotificationsSection,
  },
  {
    id: 'appearance',
    label: 'Appearance',
    summary: 'Light, dark or your device',
    intro: 'How OpenShelf looks on this device.',
    Component: AppearanceSection,
  },
  {
    id: 'subscription',
    label: 'Support OpenShelf',
    summary: 'Your supporter plan',
    intro: 'Everything on OpenShelf is free. Support pays for hosting.',
    Component: SubscriptionSection,
  },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

/*
 * Phones: a list of sections; tapping one opens it full width with a way
 * back. From 1024 px: the list on the left, the section on the right. The
 * section is in the URL (?section=security) so the back button and shared
 * links work.
 */
export function SettingsShell() {
  const params = useSearchParams();
  const requested = params.get('section');
  const chosen = SECTIONS.find((s) => s.id === requested);
  // Desktop always shows a section; phones show the list until one is chosen.
  const active = chosen ?? SECTIONS[0];
  const user = useAuthStore((s) => s.user);

  return (
    <Container className="py-6 sm:py-10">
      <h1
        className={cn(
          'mb-6 font-display text-4xl font-semibold tracking-tight',
          chosen && 'max-lg:sr-only'
        )}
      >
        Settings
      </h1>

      <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
        <div className={cn(chosen && 'max-lg:hidden')}>
          {user && (
            <div className="mb-4 flex items-center gap-3 border-b border-rule pb-4">
              <Avatar name={user.name} src={user.avatarUrl} className="size-11 text-xl" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-sm text-ink-2">{user.email}</p>
              </div>
            </div>
          )}
          <nav aria-label="Settings sections" className="lg:sticky lg:top-20">
            <ul className="flex flex-col max-lg:divide-y max-lg:divide-rule max-lg:border-y max-lg:border-rule">
              {SECTIONS.map((s) => {
                const current = s.id === active.id;
                return (
                  <li key={s.id}>
                    <Link
                      href={`/settings?section=${s.id}`}
                      aria-current={current ? 'page' : undefined}
                      className={cn(
                        'group flex min-h-14 items-center gap-3 px-1 py-2 lg:min-h-11 lg:rounded-control lg:px-3',
                        'lg:hover:bg-sunken',
                        current && 'lg:bg-sunken lg:shadow-[inset_3px_0_0_var(--ink)]'
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{s.label}</span>
                        <span className="block text-sm text-ink-2 lg:hidden">{s.summary}</span>
                      </span>
                      <ChevronRight className="size-5 text-ink-2 lg:hidden" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <section
          aria-labelledby="settings-section-title"
          className={cn('min-w-0 max-w-[45rem]', !chosen && 'max-lg:hidden')}
        >
          <Link
            href="/settings"
            className="-ml-1 mb-3 inline-flex min-h-11 items-center gap-1.5 px-1 text-sm font-semibold text-ink-2 hover:text-ink lg:hidden"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Settings
          </Link>
          <h2
            id="settings-section-title"
            className="font-display text-3xl font-semibold tracking-tight"
          >
            {active.label}
          </h2>
          <p className="mt-1 mb-6 text-ink-2">{active.intro}</p>
          <SectionBody id={active.id} />
        </section>
      </div>
    </Container>
  );
}

function SectionBody({ id }: { id: SectionId }) {
  const section = SECTIONS.find((s) => s.id === id)!;
  const C = section.Component;
  // key: switching sections resets each form's local state.
  return <C key={id} />;
}
