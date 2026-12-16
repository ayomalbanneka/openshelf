'use client';
import { useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/utils';
import { http } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import Link from 'next/link';

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

const relTime = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

export function NotificationBell() {
  const { user } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const userId = user?.id;

  const load = () =>
    http
      .get('/notifications?limit=15')
      .then(({ data }) => {
        setNotifications(data.data);
        setUnread(data.meta?.unreadCount ?? 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

  const fetchNotifications = () => {
    if (!userId) return;
    setLoading(true);
    load();
  };

  useEffect(() => {
    if (!userId) return;
    const poll = () =>
      http
        .get('/notifications?limit=15')
        .then(({ data }) => {
          setNotifications(data.data);
          setUnread(data.meta?.unreadCount ?? 0);
        })
        .catch(() => {});
    poll();
    // Poll every 30 seconds for new notifications
    const id = setInterval(poll, 30_000);
    return () => clearInterval(id);
  }, [userId]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleMarkRead = async (id: string) => {
    await http.patch(`/notifications/${id}/read`).catch(() => {});
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
  };

  const handleMarkAllRead = async () => {
    await http.patch('/notifications/read-all').catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnread(0);
  };

  const handleDelete = async (id: string, wasUnread: boolean) => {
    await http.delete(`/notifications/${id}`).catch(() => {});
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (wasUnread) setUnread((u) => Math.max(0, u - 1));
  };

  if (!user) return null;

  const label = unread > 0 ? `Notifications, ${unread} unread` : 'Notifications';

  return (
    <div ref={ref} className="relative">
      <IconButton
        label={label}
        aria-expanded={open}
        aria-controls="notifications-panel"
        onClick={() => {
          setOpen((o) => !o);
          if (!open) fetchNotifications();
        }}
      >
        <Bell className="size-5" aria-hidden />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute right-1.5 top-1.5 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-highlight px-1 font-mono text-micro font-medium text-[#1a2226] ring-2 ring-paper"
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </IconButton>

      <div
        id="notifications-panel"
        hidden={!open}
        className="fixed inset-x-2 top-[calc(3.5rem+env(safe-area-inset-top))] z-50 overflow-hidden rounded-control border border-rule bg-surface shadow-[0_8px_32px_rgba(0,0,0,0.14)] animate-fade sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
      >
        <div className="flex items-center justify-between border-b border-rule py-1 pl-4 pr-1">
          <h2 className="text-sm font-semibold">
            Notifications
            {unread > 0 && (
              <span className="ml-2 font-mono text-xs text-ink-2">{unread} unread</span>
            )}
          </h2>
          {unread > 0 && (
            <IconButton label="Mark all as read" onClick={handleMarkAllRead}>
              <CheckCheck className="size-4" aria-hidden />
            </IconButton>
          )}
        </div>

        <div className="max-h-[min(24rem,70dvh)] overflow-y-auto overscroll-contain">
          {loading && notifications.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-2">Loading…</p>
          ) : notifications.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-2">
              Nothing new. Approvals and replies show up here.
            </p>
          ) : (
            <ul>
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={cn(
                    'relative flex items-start gap-3 border-b border-rule px-4 py-3 last:border-b-0',
                    !n.isRead && 'bg-sunken'
                  )}
                >
                  {!n.isRead && (
                    <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-highlight" />
                  )}
                  <div className="min-w-0 flex-1">
                    {n.link ? (
                      <Link
                        href={n.link}
                        className="text-sm font-semibold leading-snug hover:underline"
                        onClick={() => {
                          if (!n.isRead) handleMarkRead(n.id);
                          setOpen(false);
                        }}
                      >
                        {n.title}
                      </Link>
                    ) : (
                      <p className="text-sm font-semibold leading-snug">{n.title}</p>
                    )}
                    <p className="mt-0.5 line-clamp-2 text-xs text-ink-2">{n.body}</p>
                    <p className="mt-1 font-mono text-micro text-ink-2">
                      {!n.isRead && <span className="sr-only">Unread. </span>}
                      {relTime(n.createdAt)}
                    </p>
                  </div>
                  <div className="-mr-2 flex shrink-0 items-center">
                    {!n.isRead && (
                      <IconButton label="Mark as read" onClick={() => handleMarkRead(n.id)}>
                        <Check className="size-4" aria-hidden />
                      </IconButton>
                    )}
                    <IconButton
                      label="Delete notification"
                      onClick={() => handleDelete(n.id, !n.isRead)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
