'use client';
import { BookOpen, Download, Headphones, ListOrdered } from 'lucide-react';
import { Button, buttonClasses } from '@/components/ui/Button';
import type { PrimaryAction } from './useResourceActions';

const ICONS = {
  reader: BookOpen,
  audio: Headphones,
  lessons: ListOrdered,
  download: Download,
};

export function PrimaryButton({
  action,
  onActivate,
  className,
}: {
  action: PrimaryAction;
  onActivate: () => void;
  className?: string;
}) {
  const Icon = ICONS[action.kind];
  if (action.kind === 'download') {
    return (
      <a
        href={action.href}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses({
          className: `min-h-12 text-base ${className ?? ''}`,
        })}
      >
        <Icon className="size-5" aria-hidden />
        {action.label}
      </a>
    );
  }
  return (
    <Button
      onClick={onActivate}
      className={`min-h-12 text-base ${className ?? ''}`}
      icon={<Icon className="size-5" aria-hidden />}
    >
      {action.label}
    </Button>
  );
}
