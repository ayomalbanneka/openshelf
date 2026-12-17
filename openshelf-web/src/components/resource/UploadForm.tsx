'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useWatch, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, FileUp, Plus, Trash2, X } from 'lucide-react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { typeMeta } from '@/lib/resource-meta';
import { cn } from '@/lib/utils';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Field, Fieldset, Input, Select, Textarea } from '@/components/ui/Field';
import { LanguageOptions } from '@/components/taxonomy/LanguageOptions';
import { LevelOptions } from '@/components/taxonomy/LevelOptions';
import { CurriculumOptions } from '@/components/taxonomy/CurriculumOptions';
import { SubjectOptions } from '@/components/taxonomy/SubjectOptions';
import { languageName } from '@/lib/languages';
import { categoryTrail, levelName, type Taxonomy } from '@/lib/taxonomy';

/* ── Data ───────────────────────────────────────────────────────────── */

interface Tag {
  id: string;
  name: string;
  slug: string;
}
interface Lesson {
  key: string;
  title: string;
  duration: string;
  file: File | null;
}

type ResourceType = 'BOOK' | 'COURSE' | 'EXAM_PAPER' | 'DOCUMENT' | 'AUDIO';

const TYPES: { value: ResourceType; hint: string; accept: string; formats: string }[] = [
  {
    value: 'BOOK',
    hint: 'Textbooks, novels, references',
    accept: '.pdf,.epub,.doc,.docx',
    formats: 'PDF, EPUB or Word',
  },
  {
    value: 'EXAM_PAPER',
    hint: 'Past papers, model papers',
    accept: '.pdf,.doc,.docx',
    formats: 'PDF or Word',
  },
  {
    value: 'DOCUMENT',
    hint: 'Notes, articles, guides',
    accept: '.pdf,.doc,.docx,.epub',
    formats: 'PDF, Word or EPUB',
  },
  {
    value: 'COURSE',
    hint: 'A series of video or audio lessons',
    accept: 'video/*,audio/*',
    formats: 'video or audio',
  },
  {
    value: 'AUDIO',
    hint: 'Lectures, talks, audiobooks',
    accept: '.mp3,.wav,.ogg,.m4a',
    formats: 'MP3, WAV, OGG or M4A',
  },
];

const EXAM_TYPES = [
  { value: 'PAST_PAPER', label: 'Past paper' },
  { value: 'MODEL_PAPER', label: 'Model paper' },
  { value: 'ASSIGNMENT', label: 'Assignment' },
  { value: 'QUIZ', label: 'Quiz' },
];

const MAX_FILE = 500 * 1024 * 1024;
const MAX_COVER = 10 * 1024 * 1024;
const THIS_YEAR = new Date().getFullYear();
const DRAFT_KEY = 'openshelf:upload-draft';

const year = z
  .string()
  .optional()
  .refine(
    (v) => !v || (/^\d{4}$/.test(v) && +v >= 1900 && +v <= THIS_YEAR + 1),
    'Enter a four-digit year.'
  );

const schema = z
  .object({
    type: z.enum(['BOOK', 'COURSE', 'EXAM_PAPER', 'DOCUMENT', 'AUDIO']),
    title: z.string().trim().min(2, 'Add a title of at least 2 characters.'),
    categoryId: z.string().min(1, 'Choose a subject.'),
    level: z.string().optional(),
    curriculumId: z.string().optional(),
    language: z.string().min(1),
    description: z.string().optional(),
    author: z.string().optional(),
    publisher: z.string().optional(),
    isbn: z
      .string()
      .optional()
      .refine(
        (v) => !v || /^[\d-]{10,17}[\dXx]?$/.test(v.replace(/\s/g, '')),
        'That doesn’t look like an ISBN.'
      ),
    publicationYear: year,
    pageCount: z
      .string()
      .optional()
      .refine((v) => !v || (/^\d+$/.test(v) && +v > 0), 'Enter a whole number.'),
    examSubject: z.string().optional(),
    examYear: year,
    examGrade: z.string().optional(),
    examInstitution: z.string().optional(),
    examType: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    if (d.type !== 'EXAM_PAPER') return;
    if (!d.examSubject?.trim())
      ctx.addIssue({ code: 'custom', path: ['examSubject'], message: 'Add the subject.' });
    if (!d.examYear)
      ctx.addIssue({ code: 'custom', path: ['examYear'], message: 'Add the exam year.' });
  });

type Values = z.infer<typeof schema>;

const DEFAULTS: Values = {
  type: 'BOOK',
  title: '',
  categoryId: '',
  level: '',
  curriculumId: '',
  language: 'en',
  examType: 'PAST_PAPER',
};

// Which optional fields each type asks for. Exam fields are handled separately.
const EXTRA: Record<ResourceType, (keyof Values)[]> = {
  BOOK: ['author', 'publisher', 'isbn', 'publicationYear', 'pageCount'],
  DOCUMENT: ['author', 'publisher', 'publicationYear', 'pageCount'],
  EXAM_PAPER: ['pageCount'],
  COURSE: ['author', 'publicationYear'],
  AUDIO: ['author', 'publicationYear'],
};

const AUTHOR_LABEL: Record<ResourceType, string> = {
  BOOK: 'Author',
  DOCUMENT: 'Author',
  EXAM_PAPER: 'Author',
  COURSE: 'Teacher or instructor',
  AUDIO: 'Speaker or narrator',
};

const DETAIL_FIELDS: FieldPath<Values>[] = [
  'title',
  'categoryId',
  'language',
  'isbn',
  'publicationYear',
  'pageCount',
  'examSubject',
  'examYear',
];

const STEPS = ['File', 'Details', 'Review'] as const;
type Step = 0 | 1 | 2;

const mb = (n: number) =>
  n < 1024 * 1024
    ? `${Math.max(1, Math.round(n / 1024))} KB`
    : `${(n / (1024 * 1024)).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;

const titleFromFile = (name: string) =>
  name
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/* ── Draft ──────────────────────────────────────────────────────────── */

interface Draft {
  values: Partial<Values>;
  tagIds: string[];
  savedAt: number;
}

function readDraft(): Draft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Draft;
    // Older than two weeks is more likely to confuse than help.
    return Date.now() - d.savedAt < 14 * 864e5 ? d : null;
  } catch {
    return null;
  }
}

/* ── Pieces ─────────────────────────────────────────────────────────── */

function Stepper({ step }: { step: Step }) {
  return (
    <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Upload steps">
      {STEPS.map((label, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li
            key={label}
            aria-current={current ? 'step' : undefined}
            className={cn(
              'border-t-[3px] pt-2 text-sm',
              current
                ? 'border-ink font-semibold text-ink'
                : done
                  ? 'border-ink/40 text-ink'
                  : 'border-rule text-ink-2'
            )}
          >
            <span className="font-mono text-xs tabular">{i + 1}</span> {label}
            {done && <span className="sr-only"> (done)</span>}
          </li>
        );
      })}
    </ol>
  );
}

function FileDrop({
  id,
  accept,
  formats,
  file,
  onFile,
  error,
  label,
}: {
  id: string;
  accept: string;
  formats: string;
  file: File | null;
  onFile: (f: File | null) => void;
  error?: string;
  label: string;
}) {
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const errId = `${id}-error`;

  if (file) {
    return (
      <div className="flex items-center gap-3 rounded-control border border-rule bg-surface p-3">
        <Check className="size-5 shrink-0 text-success" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{file.name}</p>
          <p className="text-xs text-ink-2 tabular">{mb(file.size)}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onFile(null);
            // Return focus somewhere sensible once the button disappears.
            requestAnimationFrame(() => document.getElementById(id)?.focus());
          }}
        >
          Change
        </Button>
      </div>
    );
  }

  return (
    <div>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) onFile(f);
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-control border border-dashed px-4 py-10 text-center transition-colors duration-100',
          'has-[:focus-visible]:border-ink has-[:focus-visible]:shadow-[0_0_0_3px_var(--highlight)]',
          over
            ? 'border-ink bg-highlight/15'
            : error
              ? 'border-error'
              : 'border-field bg-surface hover:border-ink'
        )}
      >
        <FileUp className="size-6 text-ink-2" aria-hidden />
        <span className="text-base font-semibold">{label}</span>
        <span className="text-sm text-ink-2">
          <span className="pointer-fine:inline hidden">Drop it here or click to choose. </span>
          {formats}, up to 500 MB.
        </span>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          className="sr-only"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          onChange={(e) => onFile(e.target.files?.[0] ?? null)}
        />
      </label>
      {error && (
        <p id={errId} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

function CoverPicker({
  cover,
  onChange,
}: {
  cover: File | null;
  onChange: (f: File | null) => void;
}) {
  const [error, setError] = useState('');
  const preview = useMemo(() => (cover ? URL.createObjectURL(cover) : null), [cover]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">
        Cover image <span className="ml-1 text-sm font-normal text-ink-2">Optional</span>
      </p>
      <div className="flex items-center gap-4">
        <div className="flex h-24 w-[4.5rem] shrink-0 items-center justify-center overflow-hidden rounded-cover border border-rule bg-sunken">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="size-full object-cover" />
          ) : (
            <span className="px-1 text-center text-xs text-ink-2">No cover</span>
          )}
        </div>
        <div className="flex flex-col items-start gap-1">
          <label
            htmlFor="cover"
            className="cursor-pointer text-sm font-semibold underline underline-offset-2 has-[:focus-visible]:shadow-[0_0_0_3px_var(--highlight)]"
          >
            {cover ? 'Choose another image' : 'Choose an image'}
            <input
              id="cover"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              aria-describedby="cover-hint"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > MAX_COVER) {
                  setError('That image is over 10 MB.');
                  return;
                }
                setError('');
                onChange(f);
              }}
            />
          </label>
          {cover && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-sm text-ink-2 underline underline-offset-2"
            >
              Remove
            </button>
          )}
          <p id="cover-hint" className="text-xs text-ink-2">
            JPG, PNG or WebP, up to 10 MB. Without one, we make a plain cover from the title.
          </p>
          {error && <p className="text-sm text-error">{error}</p>}
        </div>
      </div>
    </div>
  );
}

function Lessons({
  lessons,
  setLessons,
  error,
}: {
  lessons: Lesson[];
  setLessons: (l: Lesson[]) => void;
  error?: string;
}) {
  const update = (key: string, patch: Partial<Lesson>) =>
    setLessons(lessons.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  const add = () => {
    const key = Math.random().toString(36).slice(2);
    setLessons([...lessons, { key, title: '', duration: '', file: null }]);
    requestAnimationFrame(() => document.getElementById(`lesson-${key}-title`)?.focus());
  };

  return (
    <Fieldset legend="Lessons" description="Add them in the order people should watch or listen.">
      {lessons.length > 0 && (
        <ol className="flex flex-col gap-3">
          {lessons.map((l, i) => (
            <li key={l.key} className="rounded-control border border-rule bg-surface p-3">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase text-ink-2">Lesson {i + 1}</span>
                <button
                  type="button"
                  onClick={() => setLessons(lessons.filter((x) => x.key !== l.key))}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-control text-ink-2 hover:bg-sunken hover:text-error pointer-fine:min-h-8 pointer-fine:min-w-8"
                  aria-label={`Remove lesson ${i + 1}`}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_7rem]">
                <Field label="Title" id={`lesson-${l.key}-title`}>
                  <Input
                    value={l.title}
                    onChange={(e) => update(l.key, { title: e.target.value })}
                  />
                </Field>
                <Field label="Length" id={`lesson-${l.key}-dur`} optional hint="mm:ss">
                  <Input
                    value={l.duration}
                    inputMode="numeric"
                    onChange={(e) => update(l.key, { duration: e.target.value })}
                  />
                </Field>
              </div>
              <div className="mt-3">
                {l.file ? (
                  <p className="flex items-center gap-2 text-sm">
                    <Check className="size-4 text-success" aria-hidden />
                    <span className="min-w-0 truncate">{l.file.name}</span>
                    <span className="text-ink-2 tabular">{mb(l.file.size)}</span>
                    <button
                      type="button"
                      className="ml-auto text-ink-2 underline underline-offset-2"
                      onClick={() => update(l.key, { file: null })}
                    >
                      Remove file
                    </button>
                  </p>
                ) : (
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold underline underline-offset-2 has-[:focus-visible]:shadow-[0_0_0_3px_var(--highlight)]">
                    <FileUp className="size-4" aria-hidden />
                    Attach the video or audio
                    <input
                      type="file"
                      accept="video/*,audio/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) update(l.key, { file: f });
                      }}
                    />
                  </label>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      <div>
        <Button variant="secondary" onClick={add} id="add-lesson">
          <Plus className="size-4" aria-hidden />
          Add a lesson
        </Button>
        {error && <p className="mt-1.5 text-sm text-error">{error}</p>}
      </div>
    </Fieldset>
  );
}

function TagPicker({
  available,
  setAvailable,
  selected,
  onChange,
}: {
  available: Tag[];
  setAvailable: (fn: (prev: Tag[]) => Tag[]) => void;
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const q = query.trim().toLowerCase();
  const chosen = available.filter((t) => selected.includes(t.id));
  const matches = available
    .filter((t) => !selected.includes(t.id) && (!q || t.name.toLowerCase().includes(q)))
    .slice(0, 12);
  const exact = available.find((t) => t.name.toLowerCase() === q);

  const add = (id: string) => {
    onChange([...selected, id]);
    setQuery('');
  };

  const create = async () => {
    const name = query.trim();
    if (!name) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await http.post('/tags', { name });
      setAvailable((prev) => [...prev, data]);
      add(data.id);
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't add that tag."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Field
        label="Tags"
        id="tag-query"
        optional
        hint="Help people find it: a subject, a syllabus, an exam."
      >
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
          enterKeyHint="done"
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            if (exact && !selected.includes(exact.id)) add(exact.id);
            else if (!exact && q) create();
          }}
        />
      </Field>
      {chosen.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Chosen tags">
          {chosen.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onChange(selected.filter((x) => x !== t.id))}
                className="inline-flex min-h-8 items-center gap-1 rounded-full bg-ink px-3 text-xs font-semibold text-paper"
                aria-label={`Remove tag ${t.name}`}
              >
                {t.name}
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {(matches.length > 0 || (q && !exact)) && (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Suggested tags">
          {matches.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => add(t.id)}
                className="inline-flex min-h-8 items-center rounded-full border border-field px-3 text-xs text-ink hover:border-ink"
              >
                {t.name}
              </button>
            </li>
          ))}
          {q && !exact && (
            <li>
              <button
                type="button"
                onClick={create}
                disabled={busy}
                className="inline-flex min-h-8 items-center gap-1 rounded-full border border-dashed border-ink px-3 text-xs font-semibold disabled:opacity-50"
              >
                <Plus className="size-3.5" aria-hidden />
                {busy ? 'Adding…' : `New tag “${query.trim()}”`}
              </button>
            </li>
          )}
        </ul>
      )}
      {error && <p className="mt-1.5 text-sm text-error">{error}</p>}
    </div>
  );
}

/* ── Form ───────────────────────────────────────────────────────────── */

export function UploadForm({ taxonomy, tags }: { taxonomy: Taxonomy; tags: Tag[] }) {
  const [draft] = useState(readDraft);
  const [showDraftNote, setShowDraftNote] = useState(Boolean(draft));
  const [step, setStep] = useState<Step>(0);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [cover, setCover] = useState<File | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [tagIds, setTagIds] = useState<string[]>(draft?.tagIds ?? []);
  const [availableTags, setAvailableTags] = useState(tags);
  const [progress, setProgress] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [subjectQuery, setSubjectQuery] = useState('');
  const [done, setDone] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { ...DEFAULTS, ...draft?.values },
    shouldFocusError: true,
    mode: 'onTouched',
  });
  const { register, setValue, getValues, trigger, formState, reset, control } = form;
  const errors = formState.errors;
  // useWatch rather than the form's watch function, which the React Compiler can't memoise.
  const values = useWatch({ control });
  const type = values.type as ResourceType;
  const meta = TYPES.find((t) => t.value === type)!;
  const isCourse = type === 'COURSE';
  const extras = EXTRA[type];

  // Save typed details as you go. Files can't be stored, so they aren't.
  // Nothing is saved until something has been typed, so an untouched form
  // doesn't offer to "restore" an empty draft next time.
  const touched = formState.isDirty || tagIds.length > 0;
  useEffect(() => {
    if (!touched) return;
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ values, tagIds, savedAt: Date.now() }));
  }, [values, tagIds, touched]);

  const go = (s: Step) => {
    setStep(s);
    // Move focus to the step heading so screen readers hear where they are.
    requestAnimationFrame(() => {
      headingRef.current?.focus();
      headingRef.current?.scrollIntoView({ block: 'start' });
    });
  };

  const discardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    reset(DEFAULTS);
    setTagIds([]);
    setShowDraftNote(false);
  };

  const pickFile = (f: File | null) => {
    if (f && f.size > MAX_FILE) {
      setFileError(`That file is ${mb(f.size)}. The limit is 500 MB.`);
      return;
    }
    setFileError('');
    setFile(f);
    if (f && !getValues('title')) setValue('title', titleFromFile(f.name));
  };

  const nextFromFile = () => {
    if (isCourse) {
      if (lessons.length === 0) {
        setFileError('Add at least one lesson.');
        document.getElementById('add-lesson')?.focus();
        return;
      }
    } else if (!file) {
      setFileError(`Choose the ${typeMeta(type).label.toLowerCase()} file to upload.`);
      document.getElementById('main-file')?.focus();
      return;
    }
    setFileError('');
    go(1);
  };

  const nextFromDetails = async () => {
    // trigger() with shouldFocusError focuses the first invalid field.
    const ok = await trigger(DETAIL_FIELDS, { shouldFocus: true });
    if (ok) go(2);
  };

  const submit = async () => {
    const values = getValues();
    setSubmitError('');
    setProgress(0);
    const body = new FormData();
    const keep = new Set<keyof Values>([
      'type',
      'title',
      'categoryId',
      'level',
      'curriculumId',
      'language',
      'description',
      ...extras,
    ]);
    if (type === 'EXAM_PAPER')
      ['examSubject', 'examYear', 'examGrade', 'examInstitution', 'examType'].forEach((k) =>
        keep.add(k as keyof Values)
      );
    for (const [k, v] of Object.entries(values)) {
      if (keep.has(k as keyof Values) && v) body.append(k, String(v).trim());
    }
    if (tagIds.length) body.append('tagIds', JSON.stringify(tagIds));
    if (cover) body.append('thumbnail', cover);
    if (isCourse) {
      body.append(
        'lessons',
        JSON.stringify(lessons.map((l) => ({ title: l.title.trim(), duration: l.duration.trim() })))
      );
      lessons.forEach((l, i) => l.file && body.append(`lessonFile_${i}`, l.file));
    } else if (file) {
      body.append('file', file);
    }

    try {
      await http.post('/resources', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100)),
      });
      localStorage.removeItem(DRAFT_KEY);
      setDone(true);
      requestAnimationFrame(() => headingRef.current?.focus());
    } catch (err) {
      setSubmitError(
        getErrorMessage(err, 'The upload failed. Nothing was saved, so you can try again.')
      );
      setProgress(null);
    }
  };

  const { categories, curricula } = taxonomy;
  const curriculum = curricula.find((c) => c.id === values.curriculumId);
  const subjectTrail = categoryTrail(categories, { id: values.categoryId });
  const subjectName = subjectTrail.at(-1) ?? '';

  if (done) {
    return (
      <div>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-2xl font-semibold outline-none"
        >
          Uploaded. Thank you.
        </h2>
        <p className="mt-3 max-w-[60ch] text-base text-ink-2">
          We&apos;re scanning the file for viruses now, usually under a minute. After that a
          moderator reviews it, and you&apos;ll get a notification when it&apos;s public. You can
          follow it on your dashboard.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <ButtonLink href="/dashboard">Go to your dashboard</ButtonLink>
          <Button
            variant="secondary"
            onClick={() => {
              reset(DEFAULTS);
              setFile(null);
              setCover(null);
              setLessons([]);
              setTagIds([]);
              setProgress(null);
              setDone(false);
              go(0);
            }}
          >
            Upload another
          </Button>
        </div>
      </div>
    );
  }

  const title = values.title;

  return (
    <form noValidate onSubmit={(e) => e.preventDefault()}>
      <Stepper step={step} />

      {showDraftNote && draft && (
        <Alert
          tone="info"
          className="mb-6"
          title="We kept your details from last time"
          action={
            <Button size="sm" variant="ghost" onClick={discardDraft}>
              Start over
            </Button>
          }
        >
          Saved{' '}
          {new Date(draft.savedAt).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
          . Files aren&apos;t kept, so you&apos;ll need to choose the file again.
        </Alert>
      )}

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mb-5 scroll-mt-24 font-display text-2xl font-semibold outline-none"
      >
        {step === 0 && 'What are you sharing?'}
        {step === 1 && 'Describe it'}
        {step === 2 && 'Check and upload'}
      </h2>

      {/* Step 1: type and file */}
      <div hidden={step !== 0} className="flex flex-col gap-8">
        <fieldset>
          <legend className="sr-only">Type</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {TYPES.map((t) => {
              const m = typeMeta(t.value);
              const Icon = m.icon;
              return (
                <label
                  key={t.value}
                  className={cn(
                    'flex min-h-14 cursor-pointer items-start gap-3 rounded-control border bg-surface p-3 transition-colors duration-100',
                    'has-[:checked]:border-ink has-[:checked]:shadow-[inset_0_0_0_1px_var(--ink)] has-[:focus-visible]:shadow-[0_0_0_3px_var(--highlight)]',
                    'border-field hover:border-ink'
                  )}
                >
                  <input type="radio" value={t.value} {...register('type')} className="sr-only" />
                  <Icon className={cn('mt-0.5 size-5 shrink-0', m.text)} aria-hidden />
                  <span>
                    <span className="block text-sm font-semibold">{m.label}</span>
                    <span className="block text-xs text-ink-2">{t.hint}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {isCourse ? (
          <Lessons lessons={lessons} setLessons={setLessons} error={fileError} />
        ) : (
          <FileDrop
            id="main-file"
            accept={meta.accept}
            formats={meta.formats}
            file={file}
            onFile={pickFile}
            error={fileError}
            label={`Choose the ${typeMeta(type).label.toLowerCase()} file`}
          />
        )}

        <div className="flex justify-end border-t border-rule pt-5">
          <Button onClick={nextFromFile}>Continue to details</Button>
        </div>
      </div>

      {/* Step 2: details */}
      <div hidden={step !== 1} className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <Field label="Title" id="title" error={errors.title?.message}>
            <Input {...register('title')} autoComplete="off" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Level" id="level" optional hint="Who it's for: O/L, A/L, a degree…">
              <Select
                {...register('level', {
                  // Drop a curriculum that isn't offered at the new level.
                  onChange: (e) => {
                    const c = curricula.find((x) => x.id === getValues('curriculumId'));
                    if (e.target.value && c && !c.levels.includes(e.target.value))
                      setValue('curriculumId', '');
                  },
                })}
              >
                <option value="">Not specific to a level</option>
                <LevelOptions />
              </Select>
            </Field>
            <Field
              label="Curriculum or exam"
              id="curriculumId"
              optional
              hint="Its subjects are listed first below."
            >
              {/* Controlled, so the choice survives the option list changing under it. */}
              <Select {...register('curriculumId')} value={values.curriculumId ?? ''}>
                <option value="">None in particular</option>
                <CurriculumOptions
                  curricula={curricula}
                  level={values.level || undefined}
                  valueKey="id"
                />
              </Select>
            </Field>
          </div>
          <div className="flex flex-col gap-2">
            <Field
              label="Subject"
              id="categoryId"
              error={errors.categoryId?.message}
              hint={subjectTrail.length > 1 ? subjectTrail.join(' › ') : undefined}
            >
              <Select
                {...register('categoryId', {
                  // An exam paper's subject starts as the one picked here.
                  onChange: (e) => {
                    if (type !== 'EXAM_PAPER' || getValues('examSubject')) return;
                    const picked = categories.find((c) => c.id === e.target.value);
                    if (picked) setValue('examSubject', picked.name);
                  },
                })}
                value={values.categoryId ?? ''}
              >
                <option value="">Choose one</option>
                <SubjectOptions
                  categories={categories}
                  valueKey="id"
                  query={subjectQuery}
                  curriculum={curriculum}
                  keep={values.categoryId}
                />
              </Select>
            </Field>
            <label className="flex flex-col gap-1.5 text-sm text-ink-2">
              Narrow the subject list
              <Input
                type="search"
                value={subjectQuery}
                onChange={(e) => setSubjectQuery(e.target.value)}
                placeholder="Try combined maths, accounting or nursing"
                autoComplete="off"
                enterKeyHint="search"
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Language" id="language">
              <Select {...register('language')}>
                <LanguageOptions />
              </Select>
            </Field>
          </div>
          <Field
            label="Description"
            id="description"
            optional
            hint="What's in it, and who it's for."
          >
            <Textarea {...register('description')} rows={4} />
          </Field>
        </div>

        {type === 'EXAM_PAPER' && (
          <Fieldset legend="About the exam">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Subject" id="examSubject" error={errors.examSubject?.message}>
                <Input {...register('examSubject')} autoComplete="off" />
              </Field>
              <Field label="Year" id="examYear" error={errors.examYear?.message}>
                <Input
                  {...register('examYear')}
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="off"
                />
              </Field>
              <Field label="Kind of paper" id="examType">
                <Select {...register('examType')}>
                  {EXAM_TYPES.map((e) => (
                    <option key={e.value} value={e.value}>
                      {e.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Grade or level"
                id="examGrade"
                optional
                hint="For example Grade 11, Year 2 or Semester 1"
              >
                <Input {...register('examGrade')} autoComplete="off" />
              </Field>
              <Field
                label="Set by"
                id="examInstitution"
                optional
                hint="The board, school or university"
                className="sm:col-span-2"
              >
                <Input {...register('examInstitution')} autoComplete="off" />
              </Field>
            </div>
          </Fieldset>
        )}

        {extras.length > 0 && (
          <Fieldset legend="More details" description="All optional. They help people find it.">
            <div className="grid gap-4 sm:grid-cols-2">
              {extras.includes('author') && (
                <Field label={AUTHOR_LABEL[type]} id="author" className="sm:col-span-2">
                  <Input {...register('author')} autoComplete="off" />
                </Field>
              )}
              {extras.includes('publisher') && (
                <Field label="Publisher" id="publisher">
                  <Input {...register('publisher')} autoComplete="off" />
                </Field>
              )}
              {extras.includes('isbn') && (
                <Field label="ISBN" id="isbn" error={errors.isbn?.message}>
                  <Input {...register('isbn')} inputMode="numeric" autoComplete="off" />
                </Field>
              )}
              {extras.includes('publicationYear') && (
                <Field
                  label="Year published"
                  id="publicationYear"
                  error={errors.publicationYear?.message}
                >
                  <Input
                    {...register('publicationYear')}
                    inputMode="numeric"
                    maxLength={4}
                    autoComplete="off"
                  />
                </Field>
              )}
              {extras.includes('pageCount') && (
                <Field label="Pages" id="pageCount" error={errors.pageCount?.message}>
                  <Input {...register('pageCount')} inputMode="numeric" autoComplete="off" />
                </Field>
              )}
            </div>
          </Fieldset>
        )}

        <TagPicker
          available={availableTags}
          setAvailable={setAvailableTags}
          selected={tagIds}
          onChange={setTagIds}
        />

        <CoverPicker cover={cover} onChange={setCover} />

        <div className="flex flex-wrap justify-between gap-2 border-t border-rule pt-5">
          <Button variant="ghost" onClick={() => go(0)}>
            Back
          </Button>
          <Button onClick={nextFromDetails}>Continue to review</Button>
        </div>
      </div>

      {/* Step 3: review */}
      <div hidden={step !== 2} className="flex flex-col gap-6">
        <dl className="divide-y divide-rule border-y border-rule">
          {[
            {
              label: 'File',
              value: isCourse
                ? `${lessons.length} ${lessons.length === 1 ? 'lesson' : 'lessons'}, ${lessons.filter((l) => l.file).length} with files`
                : file
                  ? `${file.name} (${mb(file.size)})`
                  : 'None',
              edit: 0 as Step,
            },
            { label: 'Type', value: typeMeta(type).label, edit: 0 as Step },
            { label: 'Title', value: title, edit: 1 as Step },
            { label: 'Subject', value: subjectTrail.join(' › ') || subjectName, edit: 1 as Step },
            ...(values.level || curriculum
              ? [
                  {
                    label: 'Level',
                    value: [levelName(values.level), curriculum?.name].filter(Boolean).join(' · '),
                    edit: 1 as Step,
                  },
                ]
              : []),
            { label: 'Language', value: languageName(values.language), edit: 1 as Step },
            ...(type === 'EXAM_PAPER'
              ? [
                  {
                    label: 'Exam',
                    value: [values.examSubject, values.examYear, values.examGrade]
                      .filter(Boolean)
                      .join(' · '),
                    edit: 1 as Step,
                  },
                ]
              : []),
            ...(tagIds.length
              ? [
                  {
                    label: 'Tags',
                    value: availableTags
                      .filter((t) => tagIds.includes(t.id))
                      .map((t) => t.name)
                      .join(', '),
                    edit: 1 as Step,
                  },
                ]
              : []),
            {
              label: 'Cover',
              value: cover ? cover.name : 'Plain cover from the title',
              edit: 1 as Step,
            },
          ].map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-[6.5rem_minmax(0,1fr)_auto] items-baseline gap-3 py-3 sm:grid-cols-[9rem_minmax(0,1fr)_auto]"
            >
              <dt className="text-sm text-ink-2">{row.label}</dt>
              <dd className="break-words text-sm font-semibold">{row.value || '—'}</dd>
              <dd>
                <button
                  type="button"
                  onClick={() => go(row.edit)}
                  className="text-sm underline underline-offset-2"
                  aria-label={`Change ${row.label.toLowerCase()}`}
                >
                  Change
                </button>
              </dd>
            </div>
          ))}
        </dl>

        <p className="max-w-[60ch] text-sm text-ink-2">
          Uploads are checked for viruses, then reviewed by a moderator before they&apos;re public.
          Only share things you have the right to share.
        </p>

        {submitError && <Alert tone="error">{submitError}</Alert>}

        {progress !== null && (
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span>{progress < 100 ? 'Uploading' : 'Finishing up'}</span>
              <span className="tabular">{progress}%</span>
            </div>
            <progress
              value={progress}
              max={100}
              aria-label="Upload progress"
              className="h-2 w-full appearance-none overflow-hidden rounded-full bg-sunken [&::-moz-progress-bar]:bg-ink [&::-webkit-progress-bar]:bg-sunken [&::-webkit-progress-value]:bg-ink"
            />
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2 border-t border-rule pt-5">
          <Button variant="ghost" onClick={() => go(1)} disabled={progress !== null}>
            Back
          </Button>
          <Button onClick={submit} disabled={progress !== null}>
            {progress !== null ? `Uploading ${progress}%` : 'Upload'}
          </Button>
        </div>
      </div>
    </form>
  );
}
