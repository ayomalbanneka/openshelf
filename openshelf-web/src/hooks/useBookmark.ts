'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useBookmarksStore } from '@/store/bookmarks.store';
import { toast } from '@/lib/toast';

/** Saved state and a toggle for one resource, backed by the session-wide bookmark store. */
export function useBookmark(resource: { id: string; slug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const saved = useBookmarksStore((s) => s.ids.has(resource.id));
  const pending = useBookmarksStore((s) => s.pending.has(resource.id));
  const toggleStore = useBookmarksStore((s) => s.toggle);

  const toggle = async () => {
    // Ask for sign-in only at the moment it's needed, and come back here after.
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!user.isEmailVerified) {
      router.push('/verify-email');
      return;
    }
    try {
      await toggleStore(resource);
    } catch {
      toast.error('Couldn’t update your saved items. Try again.');
    }
  };

  return { saved: Boolean(user) && saved, pending, toggle, signedIn: Boolean(user) };
}
