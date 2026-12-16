'use client';
import { useEffect, useState } from 'react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';

interface Category {
  id: string;
  name: string;
  children?: Category[];
}

export interface EditableResource {
  id: string;
  title: string;
  author?: string | null;
  description?: string | null;
  language?: string;
  publisher?: string | null;
  publicationYear?: number | null;
  pageCount?: number | null;
  category?: { id?: string; name: string };
}

const LANGUAGES: [string, string][] = [
  ['en', 'English'],
  ['si', 'Sinhala'],
  ['ta', 'Tamil'],
  ['fr', 'French'],
  ['de', 'German'],
  ['es', 'Spanish'],
  ['pt', 'Portuguese'],
  ['ar', 'Arabic'],
  ['zh', 'Chinese'],
  ['hi', 'Hindi'],
  ['ja', 'Japanese'],
  ['ko', 'Korean'],
  ['ru', 'Russian'],
  ['it', 'Italian'],
  ['nl', 'Dutch'],
  ['sv', 'Swedish'],
  ['pl', 'Polish'],
  ['tr', 'Turkish'],
  ['id', 'Indonesian'],
  ['ms', 'Malay'],
];

function EditForm({
  resource,
  onClose,
  onSaved,
}: {
  resource: EditableResource;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    title: resource.title ?? '',
    author: resource.author ?? '',
    description: resource.description ?? '',
    language: resource.language ?? 'en',
    categoryId: resource.category?.id ?? '',
    publisher: resource.publisher ?? '',
    publicationYear: resource.publicationYear ? String(resource.publicationYear) : '',
    pageCount: resource.pageCount ? String(resource.pageCount) : '',
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [titleError, setTitleError] = useState('');

  useEffect(() => {
    http
      .get('/categories')
      .then((r) => setCategories(r.data.data ?? r.data))
      .catch(() => {});
  }, []);

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.title.trim().length < 2) {
      setTitleError('A title needs at least 2 characters.');
      document.getElementById('edit-title')?.focus();
      return;
    }
    setSaving(true);
    setError('');
    try {
      await http.patch(`/admin/resources/${resource.id}/edit`, {
        title: form.title.trim(),
        author: form.author.trim() || undefined,
        description: form.description.trim() || undefined,
        language: form.language,
        categoryId: form.categoryId || undefined,
        publisher: form.publisher.trim() || undefined,
        publicationYear: form.publicationYear.trim() || undefined,
        pageCount: form.pageCount.trim() || undefined,
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't save. Nothing was changed."));
      setSaving(false);
    }
  };

  return (
    <form id="edit-resource" noValidate onSubmit={save} className="flex flex-col gap-4">
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="Title" id="edit-title" error={titleError}>
        <Input
          value={form.title}
          onChange={(e) => {
            set('title')(e);
            setTitleError('');
          }}
        />
      </Field>
      <Field label="Author" id="edit-author" optional>
        <Input value={form.author} onChange={set('author')} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" id="edit-category">
          <Select value={form.categoryId} onChange={set('categoryId')}>
            {!form.categoryId && <option value="">Choose one</option>}
            {categories.map((c) => (
              <optgroup key={c.id} label={c.name}>
                <option value={c.id}>{c.name} (general)</option>
                {c.children?.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </optgroup>
            ))}
            {/* Keep the current value visible while categories load. */}
            {categories.length === 0 && form.categoryId && (
              <option value={form.categoryId}>{resource.category?.name}</option>
            )}
          </Select>
        </Field>
        <Field label="Language" id="edit-language">
          <Select value={form.language} onChange={set('language')}>
            {LANGUAGES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Publisher" id="edit-publisher" optional>
          <Input value={form.publisher} onChange={set('publisher')} />
        </Field>
        <Field label="Year published" id="edit-year" optional>
          <Input
            value={form.publicationYear}
            onChange={set('publicationYear')}
            inputMode="numeric"
            maxLength={4}
          />
        </Field>
        <Field label="Pages" id="edit-pages" optional>
          <Input value={form.pageCount} onChange={set('pageCount')} inputMode="numeric" />
        </Field>
      </div>
      <Field label="Description" id="edit-description" optional>
        <Textarea value={form.description} onChange={set('description')} rows={6} />
      </Field>
      <div className="flex justify-end gap-2 border-t border-rule pt-4">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}

/** Edits a resource's catalogue details in a side panel. */
export function EditResourceModal({
  resource,
  onClose,
  onSaved,
}: {
  resource: EditableResource | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  return (
    <Sheet open={!!resource} onClose={onClose} title="Edit details" placement="side">
      {resource && (
        <EditForm key={resource.id} resource={resource} onClose={onClose} onSaved={onSaved} />
      )}
    </Sheet>
  );
}
