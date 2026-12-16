'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from './IconButton';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /**
   * bottom: a bottom sheet at every size.
   * side: bottom sheet on phones, right-hand panel from 1024 px.
   * center: bottom sheet on phones, centred dialog from 640 px.
   */
  placement?: 'bottom' | 'side' | 'center';
  className?: string;
}

/**
 * Bottom sheet on phones, optional side panel on desktop. Built on the native
 * <dialog> element, which gives focus trapping, Escape to close, an inert
 * background and focus return to the opener for free.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  placement = 'bottom',
  className,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onCancel={onClose}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself.
        if (e.target === e.currentTarget) onClose();
      }}
      className={cn(
        'fixed m-0 p-0 max-w-none bg-surface text-ink border-rule shadow-[0_-8px_32px_rgba(0,0,0,0.16)]',
        'backdrop:bg-black/40 backdrop:animate-fade open:animate-sheet',
        'inset-x-0 bottom-0 top-auto w-full max-h-[85dvh] rounded-t-xl border-t',
        placement === 'side' &&
          'lg:inset-y-0 lg:right-0 lg:left-auto lg:top-0 lg:h-dvh lg:max-h-none lg:w-[24rem] lg:rounded-none lg:border-t-0 lg:border-l',
        placement === 'center' &&
          'sm:inset-0 sm:m-auto sm:h-fit sm:w-[28rem] sm:rounded-control sm:border sm:open:animate-pop',
        className
      )}
    >
      <div className={cn('flex flex-col max-h-[85dvh]', placement === 'side' && 'lg:max-h-dvh')}>
        <div className="flex items-center justify-between gap-2 pl-4 pr-2 py-1 border-b border-rule">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <IconButton label="Close" onClick={onClose}>
            <X className="size-5" aria-hidden />
          </IconButton>
        </div>
        {/* Children mount only while open: nothing hidden ships in the HTML, and forms start fresh. */}
        <div className="flex-1 overflow-y-auto overscroll-contain">{open ? children : null}</div>
        {footer && (
          <div className="border-t border-rule p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
