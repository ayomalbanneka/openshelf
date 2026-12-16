'use client';
import { useState } from 'react';
import Link from 'next/link';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Pagination } from '@/components/ui/Pagination';
import { Table, THead, Th, Tr, Td, TableMessage } from '@/components/ui/Table';
import {
  ConfirmAction,
  SearchBox,
  StatusLine,
  Toolbar,
  shortDate,
  useDebounced,
  usePaged,
} from '@/components/admin/kit';

interface Club {
  id: string;
  name: string;
  slug: string;
  isPublic: boolean;
  createdAt: string;
  createdBy: { id: string; name: string; email: string };
  _count: { members: number; discussions: number };
}

export default function ClubsAdminPage() {
  const [query, setQuery] = useState('');
  const search = useDebounced(query);
  const list = usePaged<Club>('/admin/clubs', { search });
  const [status, setStatus] = useState('');

  const remove = async (c: Club) => {
    try {
      await http.delete(`/admin/clubs/${c.id}`);
      list.mutate((items) => items.filter((x) => x.id !== c.id), -1);
      setStatus(`Deleted “${c.name}”.`);
    } catch (err) {
      setStatus(getErrorMessage(err, `Couldn't delete “${c.name}”.`));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Clubs"
        description={list.items ? `${list.total.toLocaleString()} clubs.` : undefined}
      />
      <Toolbar>
        <SearchBox
          id="club-admin-search"
          label="Search clubs"
          value={query}
          onChange={setQuery}
          placeholder="Club name"
        />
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
      <Table label="Clubs" minWidth="44rem">
        <THead>
          <tr>
            <Th>Club</Th>
            <Th>Started by</Th>
            <Th className="text-right">Members</Th>
            <Th className="text-right">Discussions</Th>
            <Th className="text-right">Created</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </THead>
        <tbody>
          {list.items === null ? (
            <TableMessage colSpan={6}>Loading…</TableMessage>
          ) : list.items.length === 0 ? (
            <TableMessage colSpan={6}>{search ? 'No clubs match.' : 'No clubs yet.'}</TableMessage>
          ) : (
            list.items.map((c) => (
              <Tr key={c.id}>
                <Td className="max-w-[16rem]">
                  <Link
                    href={`/clubs/${c.slug}`}
                    className="block truncate font-semibold hover:underline"
                  >
                    {c.name}
                  </Link>
                  {!c.isPublic && <span className="text-xs text-ink-2">Private</span>}
                </Td>
                <Td className="text-ink-2">{c.createdBy?.name}</Td>
                <Td className="text-right tabular">{c._count.members}</Td>
                <Td className="text-right tabular">{c._count.discussions}</Td>
                <Td className="whitespace-nowrap text-right text-ink-2 tabular">
                  {shortDate(c.createdAt)}
                </Td>
                <Td className="text-right">
                  <ConfirmAction
                    label="Delete"
                    name={c.name}
                    question="Delete the club and every post in it?"
                    onConfirm={() => remove(c)}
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
    </>
  );
}
