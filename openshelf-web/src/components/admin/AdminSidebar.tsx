'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

type Badge = 'pending' | 'quarantine' | 'reports';
type Item = { href: string; label: string; badge?: Badge; adminOnly?: boolean };
type Section = { title: string; items: Item[] };

const SECTIONS: Section[] = [
  { title: 'Overview', items: [{ href: '/admin', label: 'Dashboard' }] },
  {
    title: 'Review',
    items: [
      { href: '/admin/pending', label: 'Pending', badge: 'pending' },
      { href: '/admin/quarantine', label: 'Quarantine', badge: 'quarantine' },
      { href: '/admin/reports', label: 'Reports' },
    ],
  },
  {
    title: 'Catalogue',
    items: [
      { href: '/admin/resources', label: 'Resources', adminOnly: true },
      { href: '/admin/categories', label: 'Categories', adminOnly: true },
      { href: '/admin/tags', label: 'Tags', adminOnly: true },
      { href: '/admin/clubs', label: 'Clubs', adminOnly: true },
    ],
  },
  {
    title: 'People',
    items: [
      { href: '/admin/users', label: 'Users', adminOnly: true },
      { href: '/admin/staff', label: 'Staff', adminOnly: true },
      { href: '/admin/audit', label: 'Audit log', adminOnly: true },
    ],
  },
  { title: 'System', items: [{ href: '/admin/monitoring', label: 'Monitoring', adminOnly: true }] },
];

export function adminSections(isAdmin: boolean) {
  return SECTIONS.map((s) => ({
    ...s,
    items: s.items.filter((i) => isAdmin || !i.adminOnly),
  })).filter((s) => s.items.length > 0);
}

function isActive(pathname: string, href: string) {
  return (
    pathname === href || (href !== '/admin' && pathname.startsWith(href + '/')) || pathname === href
  );
}

export type Counts = Partial<Record<Badge, number>>;

function Count({ n, label }: { n?: number; label: string }) {
  if (!n) return null;
  return (
    <span className="ml-auto rounded-full bg-highlight px-1.5 font-mono text-xs font-semibold text-[#15181a] tabular">
      {n}
      <span className="sr-only"> {label}</span>
    </span>
  );
}

/** Left column from 1024 px. */
export function AdminSidebar({ isAdmin, counts }: { isAdmin: boolean; counts: Counts }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex flex-col gap-5 text-sm">
      {adminSections(isAdmin).map((s) => (
        <div key={s.title}>
          <p className="mb-1 px-3 font-mono text-xs uppercase tracking-[0.06em] text-ink-2">
            {s.title}
          </p>
          <ul>
            {s.items.map((i) => {
              const active = isActive(pathname, i.href);
              return (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-9 items-center gap-2 rounded-control px-3 transition-colors duration-100',
                      active
                        ? 'bg-sunken font-semibold text-ink shadow-[inset_3px_0_0_var(--ink)]'
                        : 'text-ink-2 hover:bg-sunken/60 hover:text-ink'
                    )}
                  >
                    {i.label}
                    {i.badge && <Count n={counts[i.badge]} label="waiting" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** A scrolling row of the same links below 1024 px. */
export function AdminTabs({ isAdmin, counts }: { isAdmin: boolean; counts: Counts }) {
  const pathname = usePathname();
  const items = adminSections(isAdmin).flatMap((s) => s.items);
  return (
    <nav
      aria-label="Admin"
      className="no-scrollbar -mx-4 overflow-x-auto border-b border-rule px-4 sm:-mx-6 sm:px-6"
    >
      <ul className="flex gap-1">
        {items.map((i) => {
          const active = isActive(pathname, i.href);
          return (
            <li key={i.href} className="shrink-0">
              <Link
                href={i.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-1.5 border-b-[3px] px-2.5 text-sm whitespace-nowrap',
                  active
                    ? 'border-ink font-semibold text-ink'
                    : 'border-transparent text-ink-2 hover:text-ink'
                )}
              >
                {i.label}
                {i.badge && <Count n={counts[i.badge]} label="waiting" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
