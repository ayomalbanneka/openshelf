'use client';
import { useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Download, Flag, ListPlus, Share2, FileCheck2 } from 'lucide-react';
import type { Resource } from '@/types';
import { useAuthStore } from '@/store/auth.store';
import { toast } from '@/lib/toast';
import { Container } from '@/components/ui/Container';
import { buttonClasses } from '@/components/ui/Button';
import { SaveButton } from '@/components/catalog/SaveButton';
import { PdfViewer } from './PdfViewer';
import { AudioPlayer } from './AudioPlayer';
import { ReadingProgress } from './ReadingProgress';
import { CommentsSection } from './CommentsSection';
import { ReportDialog } from './ReportButton';
import { ResourceHeader } from './detail/ResourceHeader';
import { ResourceDetails } from './detail/ResourceDetails';
import { CourseLessons } from './detail/CourseLessons';
import { ReviewsSection } from './detail/ReviewsSection';
import { MoreFromUploader } from './detail/MoreFromUploader';
import { OverflowMenu, type OverflowItem } from './detail/OverflowMenu';
import { AddToListSheet } from './detail/AddToListSheet';
import { PrimaryButton } from './detail/PrimaryButton';
import { StickyActionBar } from './detail/StickyActionBar';
import { primaryAction } from './detail/useResourceActions';

/**
 * The resource page. Its one job: decide in five seconds, then open it.
 * Cover, title, catalogue line and the primary action sit above the fold on a
 * 360 x 800 phone; everything else follows in reading order.
 */
export function ResourceDetail({ resource }: { resource: Resource }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const [readerOpen, setReaderOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  const readerRef = useRef<HTMLDivElement>(null);

  const t = useTranslations();
  const action = primaryAction(resource, {
    action: t(`types.${resource.type}.action`),
    download: t('resource.download'),
  });
  const markScheme = resource.examPaper?.markSchemeUrl;

  const activate = () => {
    if (action.kind === 'lessons') {
      document.getElementById('lessons')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setReaderOpen(true);
    requestAnimationFrame(() => {
      readerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      readerRef.current?.focus({ preventScroll: true });
    });
  };

  const requireUser = (then: () => void) => {
    if (!user) router.push(`/login?next=${encodeURIComponent(pathname)}`);
    else then();
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: resource.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success(t('resource.linkCopied'));
      }
    } catch {
      // Share sheet dismissed.
    }
  };

  const overflow: OverflowItem[] = [
    {
      label: t('resource.downloadFile'),
      icon: Download,
      href: resource.fileUrl,
      external: true,
    },
    {
      label: t('resource.addToList'),
      icon: ListPlus,
      onSelect: () => requireUser(() => setListOpen(true)),
    },
    { label: t('resource.share'), icon: Share2, onSelect: share },
    {
      label: t('resource.report'),
      icon: Flag,
      onSelect: () => requireUser(() => setReportOpen(true)),
      tone: 'danger',
    },
  ];
  if (action.kind === 'download') overflow.shift();

  return (
    <Container className="py-6 sm:py-10">
      <ResourceHeader
        resource={resource}
        actions={
          // The primary action is named for the type.
          <div ref={actionsRef} className="flex flex-wrap items-center gap-2">
            <PrimaryButton
              action={action}
              onActivate={activate}
              className="max-sm:flex-1 sm:min-w-44"
            />
            <SaveButton resource={resource} variant="labelled" />
            {markScheme && (
              <a
                href={markScheme}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({
                  variant: 'secondary',
                  className: 'max-sm:order-last max-sm:w-full',
                })}
              >
                <FileCheck2 className="size-5" aria-hidden />
                {t('resource.markScheme')}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
            <OverflowMenu items={overflow} label={t('resource.moreActions')} />
          </div>
        }
      />

      <div className="mt-8 flex max-w-[45rem] flex-col gap-12 sm:mt-10 lg:ml-[16.5rem]">
        {readerOpen && (
          <div
            ref={readerRef}
            tabIndex={-1}
            aria-label={action.kind === 'audio' ? t('resource.audioPlayer') : t('resource.reader')}
            role="region"
            className="scroll-mt-20 outline-none lg:-ml-[16.5rem] lg:max-w-none lg:w-[calc(100%+16.5rem)]"
          >
            {action.kind === 'audio' ? (
              <AudioPlayer url={resource.fileUrl} title={resource.title} />
            ) : (
              <PdfViewer url={resource.fileUrl} onClose={() => setReaderOpen(false)} />
            )}
          </div>
        )}

        {user && <ReadingProgress resource={resource} />}

        <ResourceDetails resource={resource} />

        {resource.type === 'COURSE' && resource.lessons && resource.lessons.length > 0 && (
          <CourseLessons lessons={resource.lessons} />
        )}

        <ReviewsSection slug={resource.slug} />
        <CommentsSection slug={resource.slug} />
        {resource.uploadedBy && (
          <MoreFromUploader uploader={resource.uploadedBy} excludeId={resource.id} />
        )}
      </div>

      <StickyActionBar
        resource={resource}
        action={action}
        onActivate={activate}
        watch={actionsRef}
      />
      {user && (
        <AddToListSheet
          resourceId={resource.id}
          open={listOpen}
          onClose={() => setListOpen(false)}
        />
      )}
      {user && (
        <ReportDialog slug={resource.slug} open={reportOpen} onClose={() => setReportOpen(false)} />
      )}
    </Container>
  );
}
