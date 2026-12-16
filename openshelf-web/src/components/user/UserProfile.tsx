'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Link as LinkIcon, MapPin } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import type { Resource } from '@/types';
import { Container } from '@/components/ui/Container';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ResourceList } from '@/components/catalog/ResourceList';
import { EmptyState } from '@/components/catalog/EmptyState';
import { Avatar } from '@/components/shell/Avatar';
import { BadgeList, type Badge } from '@/components/profile/BadgeList';

interface UserData {
  id: string;
  name: string;
  bio?: string;
  avatarUrl?: string;
  website?: string;
  country?: string;
  createdAt: string;
  _count: { uploads: number; followers: number; following: number };
  badges?: Badge[];
}

export function UserProfile({ user, uploads }: { user: UserData; uploads: Resource[] }) {
  const { user: me } = useAuthStore();
  const pathname = usePathname();
  const isMe = me?.id === user.id;
  const [following, setFollowing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [followers, setFollowers] = useState(user._count.followers);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!me || isMe) return;
    api.users
      .isFollowing(user.id)
      .then((d) => setFollowing(d.isFollowing))
      .catch(() => {});
  }, [me, user.id, isMe]);

  const toggleFollow = async () => {
    setBusy(true);
    setError('');
    try {
      if (following) {
        await api.users.unfollow(user.id);
        setFollowers((c) => c - 1);
      } else {
        await api.users.follow(user.id);
        setFollowers((c) => c + 1);
      }
      setFollowing(!following);
    } catch {
      setError(following ? "Couldn't unfollow. Try again." : "Couldn't follow. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const joined = new Date(user.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
  });
  const avatar = isMe ? me?.avatarUrl : user.avatarUrl;
  const site = user.website?.replace(/^https?:\/\//, '').replace(/\/$/, '');

  return (
    <Container className="py-8 sm:py-12">
      <header className="grid gap-x-8 gap-y-5 border-b border-rule pb-8 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start">
        <Avatar name={user.name} src={avatar} className="size-20 text-4xl sm:size-24" />
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {user.name}
          </h1>
          {user.bio && <p className="mt-2 max-w-[60ch] text-base text-ink-2">{user.bio}</p>}
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2">
            {user.country && (
              <li className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden />
                {user.country}
              </li>
            )}
            {site && (
              <li>
                <a
                  href={user.website}
                  target="_blank"
                  // User-supplied link: don't pass ranking or referrer to it.
                  rel="noopener noreferrer nofollow ugc"
                  className="inline-flex items-center gap-1.5 prose-link"
                >
                  <LinkIcon className="size-4" aria-hidden />
                  {site}
                </a>
              </li>
            )}
            <li>Joined {joined}</li>
          </ul>
          <dl className="mt-4 flex gap-6 text-sm">
            {[
              ['Uploads', user._count.uploads],
              ['Followers', followers],
              ['Following', user._count.following],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-ink-2">{label}</dt>
                <dd className="font-display text-2xl font-semibold tabular leading-tight">
                  {Number(value).toLocaleString()}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex gap-2">
          {isMe ? (
            <ButtonLink href="/settings?section=profile" variant="secondary">
              Edit profile
            </ButtonLink>
          ) : me ? (
            <Button
              variant={following ? 'secondary' : 'primary'}
              onClick={toggleFollow}
              disabled={busy}
              aria-pressed={following}
            >
              {following ? 'Following' : 'Follow'}
            </Button>
          ) : (
            <ButtonLink href={`/login?next=${encodeURIComponent(pathname)}`}>Follow</ButtonLink>
          )}
        </div>
      </header>

      {error && (
        <Alert tone="error" className="mt-6">
          {error}
        </Alert>
      )}

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-labelledby="uploads-title" className="min-w-0">
          <h2 id="uploads-title" className="mb-4 font-display text-2xl font-semibold">
            Uploads
            <span className="ml-2 font-mono text-base font-normal text-ink-2 tabular">
              {user._count.uploads}
            </span>
          </h2>
          {uploads.length === 0 ? (
            <EmptyState
              action={isMe ? <ButtonLink href="/upload">Upload a resource</ButtonLink> : undefined}
            >
              {isMe
                ? "You haven't uploaded anything yet."
                : `${user.name} hasn't uploaded anything yet.`}
            </EmptyState>
          ) : (
            <ResourceList resources={uploads} view="auto" headingLevel={3} />
          )}
        </section>
        {user.badges && user.badges.length > 0 && (
          <aside className="lg:border-l lg:border-rule lg:pl-8">
            <BadgeList badges={user.badges} />
          </aside>
        )}
      </div>
    </Container>
  );
}
