'use client';
import type { Resource } from '@/types';
import { typeMeta } from '@/lib/resource-meta';

export type PrimaryAction =
  | { kind: 'reader'; label: string }
  | { kind: 'audio'; label: string }
  | { kind: 'lessons'; label: string }
  | { kind: 'download'; label: string; href: string };

export function isPdf(r: Pick<Resource, 'mimeType' | 'fileUrl'>) {
  return (
    r.mimeType === 'application/pdf' ||
    Boolean(r.fileUrl?.toLowerCase().split('?')[0].endsWith('.pdf'))
  );
}

export function isAudio(r: Pick<Resource, 'mimeType' | 'type'>) {
  return r.type === 'AUDIO' || Boolean(r.mimeType?.startsWith('audio/'));
}

/**
 * The one primary action, named for the type: Read, Listen, Start course, Open paper.
 * Pass the translated verb and "Download" to show them in the interface language.
 */
export function primaryAction(
  r: Resource,
  labels: { action?: string; download?: string } = {}
): PrimaryAction {
  const action = labels.action ?? typeMeta(r.type).action;
  if (r.type === 'COURSE' && r.lessons && r.lessons.length > 0)
    return { kind: 'lessons', label: action };
  if (isAudio(r)) return { kind: 'audio', label: action };
  if (isPdf(r)) return { kind: 'reader', label: action };
  return { kind: 'download', label: labels.download ?? 'Download', href: r.fileUrl };
}
