'use client';
import { useCallback, useEffect, useState } from 'react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Field';
import { Panel } from '@/components/ui/Panel';
import { ConfirmAction, StatusLine } from '@/components/admin/kit';

interface Child {
  id: string;
  name: string;
  slug: string;
  _count: { resources: number };
}
interface Category extends Child {
  description?: string;
  children: Child[];
}

function Row({
  c,
  depth,
  onDelete,
}: {
  c: Child & { description?: string };
  depth: 0 | 1;
  onDelete: (c: Child) => void;
}) {
  return (
    <li
      className={
        depth === 0
          ? 'flex items-center gap-3 border-b border-rule py-2'
          : 'flex items-center gap-3 border-b border-rule py-1.5 pl-6 before:mr-[-0.25rem] before:text-ink-2 before:content-["└"]'
      }
    >
      <div className="min-w-0 flex-1">
        <span className={depth === 0 ? 'font-semibold' : ''}>{c.name}</span>
        {c.description && (
          <span className="block truncate text-xs text-ink-2">{c.description}</span>
        )}
      </div>
      <span className="font-mono text-xs text-ink-2 tabular">
        {c._count.resources} {c._count.resources === 1 ? 'resource' : 'resources'}
      </span>
      <ConfirmAction
        label="Delete"
        name={c.name}
        question={c._count.resources ? 'It still has resources. Delete?' : 'Delete?'}
        onConfirm={() => onDelete(c)}
      />
    </li>
  );
}

export default function CategoriesPage() {
  const [cats, setCats] = useState<Category[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [status, setStatus] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [parent, setParent] = useState('');
  const [nameError, setNameError] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    http
      .get('/admin/categories')
      .then(({ data }) => {
        setCats(data.data ?? data);
        setLoadError('');
      })
      .catch((err) => setLoadError(getErrorMessage(err, "Couldn't load categories.")));
  }, []);
  useEffect(load, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError('Give it a name.');
      document.getElementById('cat-name')?.focus();
      return;
    }
    setBusy(true);
    setFormError('');
    try {
      await http.post('/admin/categories', {
        name: name.trim(),
        description: description.trim() || undefined,
        parentId: parent || undefined,
      });
      setStatus(`Added “${name.trim()}”.`);
      setName('');
      setDescription('');
      load();
    } catch (err) {
      setFormError(getErrorMessage(err, "Couldn't add the category."));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c: Child) => {
    try {
      await http.delete(`/admin/categories/${c.id}`);
      setStatus(`Deleted “${c.name}”.`);
      load();
    } catch (err) {
      setStatus(getErrorMessage(err, `Couldn't delete “${c.name}”.`));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Categories"
        description="Two levels: a subject, and optional sub-subjects under it."
      />
      <StatusLine>{status}</StatusLine>
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <section aria-label="All categories">
          {loadError && (
            <Alert
              tone="error"
              action={
                <Button size="sm" variant="secondary" onClick={load}>
                  Try again
                </Button>
              }
            >
              {loadError}
            </Alert>
          )}
          {cats === null ? (
            !loadError && (
              <div aria-busy="true" className="h-40 animate-pulse rounded-control bg-sunken" />
            )
          ) : cats.length === 0 ? (
            <p className="text-ink-2">No categories yet. Add the first one.</p>
          ) : (
            <ul className="border-t border-rule text-sm">
              {cats.map((c) => (
                <li key={c.id}>
                  <ul>
                    <Row c={c} depth={0} onDelete={remove} />
                    {c.children?.map((ch) => (
                      <Row key={ch.id} c={ch} depth={1} onDelete={remove} />
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>

        <Panel as="form" title="Add a category" onSubmit={create} headingLevel={2}>
          <div className="flex flex-col gap-4">
            {formError && <Alert tone="error">{formError}</Alert>}
            <Field label="Name" id="cat-name" error={nameError}>
              <Input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError('');
                }}
              />
            </Field>
            <Field label="Under" id="cat-parent" hint="Leave as top level for a new subject.">
              <Select value={parent} onChange={(e) => setParent(e.target.value)}>
                <option value="">Top level</option>
                {cats?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Description" id="cat-desc" optional>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} />
            </Field>
            <div>
              <Button type="submit" disabled={busy}>
                {busy ? 'Adding…' : 'Add category'}
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
