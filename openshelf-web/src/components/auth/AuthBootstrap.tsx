'use client';

import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useBookmarksStore } from '@/store/bookmarks.store';

export function AuthBootstrap() {
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const user = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const loadBookmarks = useBookmarksStore((s) => s.load);
  const resetBookmarks = useBookmarksStore((s) => s.reset);
  const ran = useRef(false);
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!hasHydrated || ran.current) return;
    ran.current = true;

    // Only bother re-validating against the server if we think someone's
    // logged in — an anonymous visitor doesn't need a wasted /auth/me call.
    if (user) {
      fetchMe();
    }
  }, [hasHydrated, user, fetchMe]);

  // Bookmark IDs: one request per session, refreshed when the account changes.
  useEffect(() => {
    if (!hasHydrated) return;
    if (userId) loadBookmarks(userId);
    else resetBookmarks();
  }, [hasHydrated, userId, loadBookmarks, resetBookmarks]);

  return null;
}
