import { create } from 'zustand';
import { http } from '@/lib/api';

/**
 * Bookmark state for the signed-in user, loaded once per session.
 *
 * /browse renders its list on the server without the user's cookies, so the list
 * response can't say what this user saved. Instead every card and the resource
 * page read from this store, which costs one request per session rather than
 * one request per card.
 */
interface BookmarksState {
  userId: string | null;
  ids: Set<string>;
  status: 'idle' | 'loading' | 'ready' | 'error';
  pending: Set<string>;
  load: (userId: string) => Promise<void>;
  reset: () => void;
  toggle: (resource: { id: string; slug: string }) => Promise<boolean>;
}

export const useBookmarksStore = create<BookmarksState>()((set, get) => ({
  userId: null,
  ids: new Set(),
  status: 'idle',
  pending: new Set(),

  load: async (userId) => {
    const { userId: current, status } = get();
    if (current === userId && (status === 'loading' || status === 'ready')) return;
    set({ userId, status: 'loading' });
    try {
      const { data } = await http.get<{ ids: string[] }>('/users/me/bookmark-ids');
      if (get().userId !== userId) return;
      set({ ids: new Set(data.ids), status: 'ready' });
    } catch {
      if (get().userId === userId) set({ status: 'error' });
    }
  },

  reset: () => set({ userId: null, ids: new Set(), status: 'idle', pending: new Set() }),

  // Optimistic: flips immediately, reverts if the request fails. Resolves to the new state.
  toggle: async ({ id, slug }) => {
    const { ids, pending } = get();
    if (pending.has(id)) return ids.has(id);
    const wasSaved = ids.has(id);

    const flip = (saved: boolean) => {
      const next = new Set(get().ids);
      if (saved) next.add(id);
      else next.delete(id);
      return next;
    };

    set({ ids: flip(!wasSaved), pending: new Set(pending).add(id) });
    try {
      if (wasSaved) await http.delete(`/resources/${slug}/bookmark`);
      else await http.post(`/resources/${slug}/bookmark`);
      return !wasSaved;
    } catch (err: unknown) {
      // 409 means it was already saved on the server: treat as success.
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (!wasSaved && status === 409) return true;
      set({ ids: flip(wasSaved) });
      throw err;
    } finally {
      const nextPending = new Set(get().pending);
      nextPending.delete(id);
      set({ pending: nextPending });
    }
  },
}));
