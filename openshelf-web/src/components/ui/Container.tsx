import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const SIZES = {
  // Content max width 1280 px; 16 px margins on phones, 24 on tablets, 32 on desktop.
  wide: 'max-w-[80rem]',
  // Reading pages and forms.
  reading: 'max-w-[45rem]',
} as const;

interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'header' | 'footer' | 'article';
  size?: keyof typeof SIZES;
}

export function Container({ as: Tag = 'div', size = 'wide', className, ...rest }: ContainerProps) {
  return (
    <Tag className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', SIZES[size], className)} {...rest} />
  );
}
