import { BookOpen, Library, Search, Users, CircleUser, type LucideIcon } from 'lucide-react';

export interface NavItem {
  href: string;
  /** Key in the "nav" messages. */
  label: 'browse' | 'search' | 'library' | 'clubs';
  icon: LucideIcon;
  /** Path prefixes that mark this item as current. */
  match: string[];
}

export const PRIMARY_NAV: NavItem[] = [
  { href: '/browse', label: 'browse', icon: BookOpen, match: ['/browse', '/resources'] },
  { href: '/search', label: 'search', icon: Search, match: ['/search'] },
  {
    href: '/library',
    label: 'library',
    icon: Library,
    match: ['/library', '/lists', '/dashboard'],
  },
  { href: '/clubs', label: 'clubs', icon: Users, match: ['/clubs'] },
];

export const YOU_ICON = CircleUser;

export function isCurrent(pathname: string, item: Pick<NavItem, 'match'>) {
  return item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
}
