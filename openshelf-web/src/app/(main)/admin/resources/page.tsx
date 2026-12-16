'use client';
import { useState } from 'react';
import Link from 'next/link';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field, Select } from '@/components/ui/Field';
import { Pagination } from '@/components/ui/Pagination';
import { Table, THead, Th, Tr, Td, TableMessage } from '@/components/ui/Table';
import { TypeLabel } from '@/components/catalog/TypeLabel';
import { EditResourceModal, type EditableResource } from '@/components/admin/EditResourceModal';
import {
  ConfirmAction,
  SearchBox,
  StatusLine,
  Toolbar,
  shortDate,
  useDebounced,
  usePaged,
} from '@/components/admin/kit';

interface Row extends EditableResource {
  slug: string;
  type: string;
  isPublished: boolean;
  createdAt: string;
  viewCount: number;
  uploadedBy: { id: string; name: string };
  category: { id?: string; name: string };
  _count: { reviews: number; bookmarks: number };
}

const TYPES: [string, string][] = [
  ['BOOK', 'Books'],
  ['EXAM_PAPER', 'Exam papers'],
  ['DOCUMENT', 'Documents'],
  ['COURSE', 'Courses'],
  ['AUDIO', 'Audio'],
];

export default function ResourcesAdminPage() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const search = useDebounced(query);
  const list = usePaged<Row>('/admin/resources', { search, type });
  const [editing, setEditing] = useState<Row | null>(null);
  const [status, setStatus] = useState('');

  const remove = async (r: Row) => {
    try {
      await http.delete(`/admin/resources/${r.id}`);
      list.mutate((items) => items.filter((x) => x.id !== r.id), -1);
      setStatus(`Deleted “${r.title}”.`);
    } catch (err) {
      setStatus(getErrorMessage(err, `Couldn't delete “${r.title}”.`));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Resources"
        description={list.items ? `${list.total.toLocaleString()} in the catalogue.` : undefined}
      />
      <Toolbar>
        <SearchBox
          id="res-search"
          label="Search resources"
          value={query}
          onChange={setQuery}
          placeholder="Title or author"
        />
        <Field label="Type" id="res-type" hideLabel className="w-full sm:w-44">
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            {TYPES.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
      </Toolbar>
      <StatusLine>{status}</StatusLine>
      {list.error && (
        <Alert
          tone="error"
          className="mb-4"
          action={
            <Button size="sm" variant="secondary" onClick={list.reload}>
              Try again
            </Button>
          }
        >
          {list.error}
        </Alert>
      )}
      <Table label="Resources" minWidth="52rem">
        <THead>
          <tr>
            <Th>Title</Th>
            <Th>Type</Th>
            <Th>Category</Th>
            <Th>Uploader</Th>
            <Th className="text-right">Views</Th>
            <Th className="text-right">Reviews</Th>
            <Th className="text-right">Added</Th>
            <Th className="text-right">
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </THead>
        <tbody>
          {list.items === null ? (
            <TableMessage colSpan={8}>Loading…</TableMessage>
          ) : list.items.length === 0 ? (
            <TableMessage colSpan={8}>
              {search || type ? 'Nothing matches those filters.' : 'No resources yet.'}
            </TableMessage>
          ) : (
            list.items.map((r) => (
              <Tr key={r.id}>
                <Td className="max-w-[18rem]">
                  <Link
                    href={`/resources/${r.slug}`}
                    className="block truncate font-semibold hover:underline"
                  >
                    {r.title}
                  </Link>
                  {!r.isPublished && <span className="text-xs text-warning">Not published</span>}
                </Td>
                <Td>
                  <TypeLabel type={r.type} />
                </Td>
                <Td className="max-w-[10rem] truncate text-ink-2">{r.category?.name}</Td>
                <Td className="max-w-[10rem] truncate text-ink-2">{r.uploadedBy?.name}</Td>
                <Td className="text-right tabular">{r.viewCount.toLocaleString()}</Td>
                <Td className="text-right tabular">{r._count?.reviews ?? 0}</Td>
                <Td className="whitespace-nowrap text-right text-ink-2 tabular">
                  {shortDate(r.createdAt)}
                </Td>
                <Td className="whitespace-nowrap text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditing(r)}
                    aria-label={`Edit ${r.title}`}
                  >
                    Edit
                  </Button>
                  <ConfirmAction
                    label="Delete"
                    name={r.title}
                    question="Delete for good?"
                    onConfirm={() => remove(r)}
                  />
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>
      {list.pages > 1 && (
        <Pagination
          className="mt-4"
          currentPage={list.page}
          totalPages={list.pages}
          onPageChange={list.setPage}
        />
      )}
      <EditResourceModal
        resource={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setStatus(`Saved “${editing?.title}”.`);
          list.reload();
        }}
      />
    </>
  );
}
