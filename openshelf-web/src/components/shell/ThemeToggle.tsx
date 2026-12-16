'use client';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useHydrated } from '@/hooks/useHydrated';
import { cn } from '@/lib/utils';

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
] as const;

/** Three-way segmented control: light, dark, follow the device. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const current = hydrated ? theme : undefined;

  return (
    <fieldset className={cn('flex flex-col gap-2', className)}>
      <legend className="text-xs font-semibold text-ink-2 mb-2">Theme</legend>
      <div className="grid grid-cols-3 gap-1 rounded-control border border-rule bg-sunken p-1">
        {OPTIONS.map(({ value, label, icon: Icon }) => (
          <label
            key={value}
            className={cn(
              'flex min-h-11 pointer-fine:min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] text-xs font-semibold text-ink-2',
              'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink',
              current === value && 'bg-surface text-ink shadow-[0_0_0_1px_var(--rule)]'
            )}
          >
            <input
              type="radio"
              name="theme"
              value={value}
              checked={current === value}
              onChange={() => setTheme(value)}
              className="sr-only"
            />
            <Icon className="size-4" aria-hidden />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
