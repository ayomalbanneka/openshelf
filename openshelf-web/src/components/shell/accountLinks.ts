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
  label: string;
  icon: LucideIcon;
  staffOnly?: boolean;
}

export function accountLinks(userId: string, role: string): AccountLink[] {
  const links: AccountLink[] = [
    { href: `/user/${userId}`, label: 'Your profile', icon: CircleUser },
    { href: '/upload', label: 'Upload a resource', icon: Upload },
    { href: '/dashboard', label: 'Your uploads', icon: BarChart3 },
    { href: '/lists', label: 'Your lists', icon: ListChecks },
    { href: '/settings', label: 'Settings', icon: Settings },
    { href: '/support', label: 'Support OpenShelf', icon: LifeBuoy },
    { href: '/admin', label: 'Admin', icon: Shield, staffOnly: true },
  ];
  const isStaff = role === 'ADMIN' || role === 'MODERATOR';
  return links.filter((l) => !l.staffOnly || isStaff);
}
