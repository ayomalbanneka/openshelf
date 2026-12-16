import Link from 'next/link';
import { Lock } from 'lucide-react';

export interface ClubSummary {
  id: string;
  name: string;
  slug: string;
  description?: string;
  isPublic: boolean;
  createdBy: { id: string; name: string };
  _count: { members: number; discussions: number };
}

const plural = (n: number, one: string, many: string) =>
  `${n.toLocaleString()} ${n === 1 ? one : many}`;

/** A club as one row in a list. The name is the link; the whole row is the target. */
export function ClubRow({ club }: { club: ClubSummary }) {
  return (
    <li className="relative grid gap-x-6 gap-y-1 border-b border-rule py-4 hover:bg-sunken/50 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline">
      <div className="min-w-0">
        <h2 className="font-display text-xl font-semibold leading-snug">
          <Link href={`/clubs/${club.slug}`} className="stretched-link hover:underline">
            {club.name}
          </Link>
          {!club.isPublic && (
            <span className="ml-2 inline-flex items-center gap-1 align-middle font-sans text-xs font-semibold text-ink-2">
              <Lock className="size-3.5" aria-hidden />
              Private
            </span>
          )}
        </h2>
        {club.description && (
          <p className="mt-0.5 line-clamp-2 max-w-[65ch] text-sm text-ink-2">{club.description}</p>
        )}
        <p className="mt-1 text-xs text-ink-2">Started by {club.createdBy.name}</p>
      </div>
      <p className="font-mono text-xs uppercase text-ink-2 tabular sm:text-right">
        {plural(club._count.members, 'member', 'members')} ·{' '}
        {plural(club._count.discussions, 'discussion', 'discussions')}
      </p>
    </li>
  );
}
