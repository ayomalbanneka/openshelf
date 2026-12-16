'use client';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { Checkbox } from '@/components/ui/Field';
import { Panel } from '@/components/ui/Panel';
import { Alert } from '@/components/ui/Alert';

const TYPES = [
  {
    key: 'RESOURCE_PUBLISHED',
    label: 'Your upload is published',
    description: 'A moderator approved something you uploaded.',
  },
  {
    key: 'RESOURCE_REJECTED',
    label: 'Your upload needs changes',
    description: "A moderator didn't approve it, and says why.",
  },
  {
    key: 'COMMENT_ON_RESOURCE',
    label: 'Comments on your uploads',
    description: 'Someone commented on a resource you uploaded.',
  },
  { key: 'NEW_FOLLOWER', label: 'New followers', description: 'Someone followed your profile.' },
  {
    key: 'CLUB_INVITE',
    label: 'Club invitations',
    description: 'Someone invited you to a reading club.',
  },
];

/** Each switch saves on its own; there's no Save button to forget. */
export function NotificationsSection() {
  const { user, setUser } = useAuthStore();
  const [prefs, setPrefs] = useState<Record<string, boolean>>(
    (user?.notificationPrefs ?? {}) as Record<string, boolean>
  );
  const [saving, setSaving] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const enabled = (key: string) => prefs[key] !== false;

  const toggle = async (key: string, label: string, value: boolean) => {
    const before = prefs;
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    setSaving(key);
    setError('');
    try {
      await api.notifications.updatePrefs(next);
      if (user) setUser({ ...user, notificationPrefs: next });
      setStatus(`${label}: ${value ? 'on' : 'off'}. Saved.`);
    } catch {
      setPrefs(before);
      setError(`"${label}" wasn't saved. Try again.`);
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {error && <Alert tone="error">{error}</Alert>}
      <Panel flush>
        <ul className="divide-y divide-rule">
          {TYPES.map((t) => (
            <li key={t.key} className="px-4 py-2 sm:px-5">
              <Checkbox
                id={`notify-${t.key}`}
                role="switch"
                label={t.label}
                description={t.description}
                checked={enabled(t.key)}
                disabled={saving === t.key}
                onChange={(e) => toggle(t.key, t.label, e.target.checked)}
              />
            </li>
          ))}
        </ul>
      </Panel>
      <p role="status" className="min-h-5 text-sm text-ink-2">
        {status}
      </p>
    </div>
  );
}
