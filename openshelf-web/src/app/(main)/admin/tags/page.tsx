'use client';
import { useState } from 'react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Table, THead, Th, Tr, Td, TableMessage } from '@/components/ui/Table';
import { ConfirmAction, SearchBox, StatusLine, Toolbar, usePaged } from '@/components/admin/kit';

interface Tag {
  id: string;
  name: string;
  slug: string;
  _count: { resources: number };
}

export default function TagsAdminPage() {
  const list = usePaged<Tag>('/admin/tags', {}, 1000);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'name' | 'uses'>('uses');
  const [status, setStatus] = useState('');

  const remove = async (t: Tag) => {
    try {
      await http.delete(`/admin/tags/${t.id}`);
      list.mutate((items) => items.filter((x) => x.id !== t.id), -1);
      setStatus(`Deleted “${t.name}”.`);
    } catch (err) {
      setStatus(getErrorMessage(err, `Couldn't delete “${t.name}”.`));
    }
  };

  const q = query.trim().toLowerCase();
  const rows = (list.items ?? [])
    .filter((t) => !q || t.name.toLowerCase().includes(q))
    .sort((a, b) =>
      sort === 'uses' ? b._count.resources - a._count.resources : a.name.localeCompare(b.name)
    );
  const unused = (list.items ?? []).filter((t) => t._count.resources === 0).length;

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Tags"
        description={
          list.items
            ? `${list.items.length.toLocaleString()} tags${unused ? `, ${unused} not used on anything` : ''}.`
            : undefined
        }
      />
      <Toolbar>
        <SearchBox
          id="tag-search"
          label="Filter tags"
          value={query}
          onChange={setQuery}
          placeholder="Tag name"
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
      <Table label="Tags" minWidth="28rem" className="max-w-2xl">
        <THead>
          <tr>
            <Th aria-sort={sort === 'name' ? 'ascending' : 'none'}>
              <button
                type="button"
                onClick={() => setSort('name')}
                className="uppercase hover:text-ink"
              >
                Tag
              </button>
            </Th>
            <Th className="text-right" aria-sort={sort === 'uses' ? 'descending' : 'none'}>
              <button
                type="button"
                onClick={() => setSort('uses')}
                className="uppercase hover:text-ink"
              >
                Used on
              </button>
            </Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </THead>
        <tbody>
          {list.items === null ? (
            <TableMessage colSpan={3}>Loading…</TableMessage>
          ) : rows.length === 0 ? (
            <TableMessage colSpan={3}>{q ? 'No tags match.' : 'No tags yet.'}</TableMessage>
          ) : (
            rows.map((t) => (
              <Tr key={t.id}>
                <Td className="font-semibold">{t.name}</Td>
                <Td className="text-right tabular">{t._count.resources}</Td>
                <Td className="text-right">
                  <ConfirmAction
                    label="Delete"
                    name={t.name}
                    question={t._count.resources ? `Remove from ${t._count.resources}?` : 'Delete?'}
                    onConfirm={() => remove(t)}
                  />
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>
    </>
  );
}
