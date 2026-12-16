import { BookOpen, Library, Search, Users, CircleUser, type LucideIcon } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Path prefixes that mark this item as current. */
  match: string[];
}

export const PRIMARY_NAV: NavItem[] = [
  { href: '/browse', label: 'Browse', icon: BookOpen, match: ['/browse', '/resources'] },
  { href: '/search', label: 'Search', icon: Search, match: ['/search'] },
  {
    href: '/library',
    label: 'Library',
    icon: Library,
    match: ['/library', '/lists', '/dashboard'],
  },
  { href: '/clubs', label: 'Clubs', icon: Users, match: ['/clubs'] },
];

export const YOU_ICON = CircleUser;

export function isCurrent(pathname: string, item: Pick<NavItem, 'match'>) {
  return item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
}
