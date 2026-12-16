import { cache } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { serverApi } from '@/lib/server-api';
import { UserProfile } from '@/components/user/UserProfile';

type Props = { params: Promise<{ id: string }> };

// One request per render, shared by generateMetadata and the page.
const getProfile = cache((id: string) => serverApi.users.getProfile(id).catch(() => null));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await getProfile(id);
  if (!user) return { title: 'Reader not found' };

  const uploads = user._count?.uploads ?? 0;
  const description = user.bio
    ? user.bio.slice(0, 160)
    : `${user.name} has shared ${uploads} ${uploads === 1 ? 'resource' : 'resources'} on OpenShelf.`;

  return {
    title: user.name,
    description,
    alternates: { canonical: `/user/${id}` },
    openGraph: {
      title: user.name,
      description,
      images: user.avatarUrl ? [{ url: user.avatarUrl }] : undefined,
    },
    twitter: { card: 'summary', title: user.name, description },
  };
}

export default async function UserProfilePage({ params }: Props) {
  const { id } = await params;
  const user = await getProfile(id);
  if (!user) notFound();
  const uploads = await serverApi.users.getUploads(id).catch(() => []);
  return (
    <UserProfile user={user} uploads={Array.isArray(uploads) ? uploads : (uploads.data ?? [])} />
  );
}
