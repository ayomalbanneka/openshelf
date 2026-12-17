'use client';
import { useEffect, useState } from 'react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { LanguageOptions } from '@/components/taxonomy/LanguageOptions';
import { LevelOptions } from '@/components/taxonomy/LevelOptions';
import { CurriculumOptions } from '@/components/taxonomy/CurriculumOptions';
import { SubjectOptions } from '@/components/taxonomy/SubjectOptions';
import { EMPTY_TAXONOMY, type Taxonomy } from '@/lib/taxonomy';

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
  level?: string | null;
  curriculumId?: string | null;
}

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
    level: resource.level ?? '',
    curriculumId: resource.curriculumId ?? '',
    publisher: resource.publisher ?? '',
    publicationYear: resource.publicationYear ? String(resource.publicationYear) : '',
    pageCount: resource.pageCount ? String(resource.pageCount) : '',
  });
  const [taxonomy, setTaxonomy] = useState<Taxonomy>(EMPTY_TAXONOMY);
  const categories = taxonomy.categories;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [titleError, setTitleError] = useState('');

  useEffect(() => {
    http
      .get<Taxonomy>('/taxonomy')
      .then((r) => setTaxonomy(r.data))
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
        // Empty strings clear these two.
        level: form.level,
        curriculumId: form.curriculumId,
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
        <Field label="Subject" id="edit-category" className="sm:col-span-2">
          <Select value={form.categoryId} onChange={set('categoryId')}>
            {!form.categoryId && <option value="">Choose one</option>}
            <SubjectOptions categories={categories} valueKey="id" keep={form.categoryId} />
            {/* Keep the current value visible while the subject list loads. */}
            {categories.length === 0 && form.categoryId && (
              <option value={form.categoryId}>{resource.category?.name}</option>
            )}
          </Select>
        </Field>
        <Field label="Level" id="edit-level" optional>
          <Select value={form.level} onChange={set('level')}>
            <option value="">Not set</option>
            <LevelOptions />
          </Select>
        </Field>
        <Field label="Curriculum or exam" id="edit-curriculum" optional>
          <Select value={form.curriculumId} onChange={set('curriculumId')}>
            <option value="">Not set</option>
            <CurriculumOptions curricula={taxonomy.curricula} valueKey="id" />
          </Select>
        </Field>
        <Field label="Language" id="edit-language">
          <Select value={form.language} onChange={set('language')}>
            <LanguageOptions />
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
