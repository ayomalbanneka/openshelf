import { cn } from '@/lib/utils';

/** One sentence and, at most, one action. No illustrations. */
export function EmptyState({
  children,
  action,
  className,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-start gap-4 border-y border-rule py-8', className)}>
      <p className="text-base text-ink-2 max-w-[50ch]">{children}</p>
      {action}
    </div>
  );
}
