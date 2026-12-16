import type { Metadata } from 'next';
import { LibraryPage } from '@/components/library/LibraryPage';

export const metadata: Metadata = {
  title: 'Your library',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <LibraryPage />;
}
