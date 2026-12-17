import type { Metadata } from 'next';
import { serverApi } from '@/lib/server-api';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/ui/PageHeader';
import { UploadForm } from '@/components/resource/UploadForm';
import { EMPTY_TAXONOMY } from '@/lib/taxonomy';

export const metadata: Metadata = { title: 'Upload', robots: { index: false } };

export default async function UploadPage() {
  const [taxonomy, tags] = await Promise.all([
    serverApi.taxonomy().catch(() => EMPTY_TAXONOMY),
    serverApi.tags.list().catch(() => []),
  ]);

  return (
    <RequireAuth requireVerified>
      <Container size="reading" className="py-8 sm:py-12">
        <PageHeader
          title="Upload"
          description="Share a book, exam paper, document, course or recording. It goes public after a moderator checks it."
        />
        <UploadForm taxonomy={taxonomy} tags={tags} />
      </Container>
    </RequireAuth>
  );
}
