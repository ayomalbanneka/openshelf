'use client';
import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LocaleSwitcher } from '@/components/shell/LocaleSwitcher';

const THEMES = [
  {
    value: 'system',
    label: 'Match my device',
    note: 'Light by day, dark at night if your device does that',
    icon: Monitor,
  },
  { value: 'light', label: 'Light', note: 'Paper and ink', icon: Sun },
  { value: 'dark', label: 'Dark', note: 'Easier in a dark room', icon: Moon },
] as const;

const noop = () => () => {};

/** A real radio group, so arrow keys move between the three choices. */
export function AppearanceSection() {
  const { theme, setTheme } = useTheme();
  // The theme is only known in the browser; render nothing selected on the server.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false
  );

  return (
    <div className="flex flex-col gap-8">
      <fieldset>
        <legend className="sr-only">Theme</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {THEMES.map(({ value, label, note, icon: Icon }) => {
            const checked = mounted && (theme ?? 'system') === value;
            return (
              <label
                key={value}
                className={cn(
                  'relative flex cursor-pointer flex-col gap-2 rounded-control border bg-surface p-4 transition-colors duration-100',
                  checked
                    ? 'border-ink shadow-[inset_0_0_0_1px_var(--ink)]'
                    : 'border-rule hover:border-ink'
                )}
              >
                <input
                  type="radio"
                  name="theme"
                  value={value}
                  checked={checked}
                  onChange={() => setTheme(value)}
                  className="peer sr-only"
                />
                <Icon className="size-5" aria-hidden />
                <span className="font-semibold">{label}</span>
                <span className="text-sm text-ink-2">{note}</span>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-control peer-focus-visible:shadow-[0_0_0_3px_var(--highlight)]"
                />
              </label>
            );
          })}
        </div>
      </fieldset>
      <LocaleSwitcher id="locale-switcher-settings" showLabel className="max-w-xs" />
    </div>
  );
}
