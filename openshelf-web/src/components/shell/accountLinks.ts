import {
  BarChart3,
  CircleUser,
  LifeBuoy,
  ListChecks,
  Settings,
  Shield,
  Upload,
  type LucideIcon,
} from 'lucide-react';

interface AccountLink {
  href: string;
  /** Key in the "account" messages. */
  label: 'profile' | 'upload' | 'uploads' | 'lists' | 'settings' | 'support' | 'admin';
  icon: LucideIcon;
  staffOnly?: boolean;
}

export function accountLinks(userId: string, role: string): AccountLink[] {
  const links: AccountLink[] = [
    { href: `/user/${userId}`, label: 'profile', icon: CircleUser },
    { href: '/upload', label: 'upload', icon: Upload },
    { href: '/dashboard', label: 'uploads', icon: BarChart3 },
    { href: '/lists', label: 'lists', icon: ListChecks },
    { href: '/settings', label: 'settings', icon: Settings },
    { href: '/support', label: 'support', icon: LifeBuoy },
    { href: '/admin', label: 'admin', icon: Shield, staffOnly: true },
  ];
  const isStaff = role === 'ADMIN' || role === 'MODERATOR';
  return links.filter((l) => !l.staffOnly || isStaff);
}
