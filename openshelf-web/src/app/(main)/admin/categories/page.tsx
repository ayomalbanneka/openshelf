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

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  parentId: string | null;
  iscedCode: string | null;
  aliases: string[];
  _count: { resources: number; children: number };
}

interface Node extends AdminCategory {
  children: Node[];
}

function tree(list: AdminCategory[]): Node[] {
  const nodes = new Map<string, Node>(list.map((c) => [c.id, { ...c, children: [] }]));
  const roots: Node[] = [];
  for (const n of nodes.values()) {
    const parent = n.parentId ? nodes.get(n.parentId) : undefined;
    if (parent) parent.children.push(n);
    else roots.push(n);
  }
  return roots;
}

const matches = (c: AdminCategory, q: string) =>
  [c.name, c.slug, c.iscedCode ?? '', ...c.aliases].some((s) => s.toLowerCase().includes(q));

/** Total resources filed here or anywhere below. */
const total = (n: Node): number =>
  n._count.resources + n.children.reduce((a, c) => a + total(c), 0);

function Row({ c, depth, onDelete }: { c: Node; depth: number; onDelete: (c: Node) => void }) {
  const count = total(c);
  return (
    <div
      className="flex items-center gap-3 border-b border-rule py-1.5"
      style={{ paddingInlineStart: `${depth * 1.5}rem` }}
    >
      <div className="min-w-0 flex-1">
        <span className={depth === 0 ? 'font-semibold' : ''}>{c.name}</span>
        {c.iscedCode && (
          <span className="ml-2 font-mono text-xs text-ink-2" title="ISCED-F 2013 field code">
            {c.iscedCode}
          </span>
        )}
        {c.aliases.length > 0 && (
          <span className="block truncate text-xs text-ink-2">
            Also found as {c.aliases.join(', ')}
          </span>
        )}
        {c.description && (
          <span className="block truncate text-xs text-ink-2">{c.description}</span>
        )}
      </div>
      <span className="font-mono text-xs text-ink-2 tabular">
        {count} {count === 1 ? 'resource' : 'resources'}
      </span>
      {/* Only empty leaves can go: the API refuses anything with subjects or resources. */}
      {c.children.length === 0 && c._count.resources === 0 && (
        <ConfirmAction
          label="Delete"
          name={c.name}
          question="Delete?"
          onConfirm={() => onDelete(c)}
        />
      )}
    </div>
  );
}

function Branch({
  node,
  depth,
  query,
  onDelete,
}: {
  node: Node;
  depth: number;
  query: string;
  onDelete: (c: Node) => void;
}) {
  const kids = node.children.filter((k) => !query || keep(k, query));
  return (
    <li>
      <Row c={node} depth={depth} onDelete={onDelete} />
      {kids.length > 0 && (
        <ul>
          {kids.map((k) => (
            <Branch key={k.id} node={k} depth={depth + 1} query={query} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </li>
  );
}

/** Keep a node when it, or anything below it, matches. */
const keep = (n: Node, q: string): boolean => matches(n, q) || n.children.some((k) => keep(k, q));

export default function CategoriesPage() {
  const [cats, setCats] = useState<AdminCategory[] | null>(null);
  const [query, setQuery] = useState('');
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

  const remove = async (c: AdminCategory) => {
    try {
      await http.delete(`/admin/categories/${c.id}`);
      setStatus(`Deleted “${c.name}”.`);
      load();
    } catch (err) {
      setStatus(getErrorMessage(err, `Couldn't delete “${c.name}”.`));
    }
  };

  const roots = tree(cats ?? []);
  const q = query.trim().toLowerCase();

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Categories"
        description="Broad fields and fields follow UNESCO's ISCED-F 2013 codes. Subjects sit under a field."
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
            <>
              <Field label="Find a category" id="cat-find" className="mb-4 max-w-sm">
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Name, alias or ISCED code"
                />
              </Field>
              <ul className="border-t border-rule text-sm">
                {roots
                  .filter((r) => !q || keep(r, q))
                  .map((r) =>
                    q || r.children.length === 0 ? (
                      <Branch key={r.id} node={r} depth={0} query={q} onDelete={remove} />
                    ) : (
                      <li key={r.id}>
                        {/* Collapsed by default: 280 rows is too many to scan at once. */}
                        <details className="group">
                          <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                            <Row c={r} depth={0} onDelete={remove} />
                          </summary>
                          <ul>
                            {r.children.map((k) => (
                              <Branch key={k.id} node={k} depth={1} query="" onDelete={remove} />
                            ))}
                          </ul>
                        </details>
                      </li>
                    )
                  )}
              </ul>
            </>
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
            <Field label="Under" id="cat-parent" hint="Most new subjects belong under a field.">
              <Select value={parent} onChange={(e) => setParent(e.target.value)}>
                <option value="">Top level (a new broad field)</option>
                {roots.map((r) => (
                  <optgroup key={r.id} label={r.name}>
                    <option value={r.id}>{r.name} itself</option>
                    {r.children.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </optgroup>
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
