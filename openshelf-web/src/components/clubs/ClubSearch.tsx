'use client';
import { useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

/** A GET form, so it works before JavaScript loads; with it, results follow typing. */
export function ClubSearch({ defaultValue }: { defaultValue?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const go = (q: string) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('search', q.trim());
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <form
      role="search"
      action={pathname}
      onSubmit={(e) => {
        e.preventDefault();
        clearTimeout(timer.current);
        go(new FormData(e.currentTarget).get('search')?.toString() ?? '');
      }}
      className="relative w-full sm:w-72"
    >
      <label htmlFor="club-search" className="sr-only">
        Search clubs
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-2"
        aria-hidden
      />
      <input
        id="club-search"
        name="search"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search clubs"
        autoComplete="off"
        enterKeyHint="search"
        onChange={(e) => {
          const q = e.target.value;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => go(q), 350);
        }}
        className="h-11 w-full rounded-control border border-field bg-surface pl-9 pr-3 text-base text-ink placeholder:text-ink-2 focus-visible:border-ink focus-visible:shadow-[0_0_0_3px_var(--highlight)] focus-visible:outline-none pointer-fine:h-10 sm:text-sm"
      />
    </form>
  );
}
