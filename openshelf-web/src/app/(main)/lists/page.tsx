import type { Metadata } from 'next';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { Container } from '@/components/ui/Container';
import { MyLists } from '@/components/lists/MyLists';

export const metadata: Metadata = { title: 'Reading lists', robots: { index: false } };

export default function ListsPage() {
  return (
    <RequireAuth>
      <Container size="reading" className="py-8 sm:py-12">
        <MyLists />
      </Container>
    </RequireAuth>
  );
}
