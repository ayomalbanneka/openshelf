'use client';
import { LANGUAGES } from '@/lib/resource-meta';
import { examYears, type Filters } from '@/lib/browse-params';

interface Category {
  id: string;
  name: string;
  slug: string;
}

const SELECT =
  'h-11 pointer-fine:h-10 w-full rounded-control border border-field bg-surface px-3 text-base sm:text-sm text-ink';

/** The filter controls, shared by the desktop column and the phone sheet. */
export function FilterFields({
  values,
  onChange,
  categories,
  showExam,
  idPrefix,
}: {
  values: Filters;
  onChange: (key: keyof Filters, value: string) => void;
  categories: Category[];
  showExam: boolean;
  idPrefix: string;
}) {
  const id = (k: string) => `${idPrefix}-${k}`;
  return (
    <div className="flex flex-col gap-5">
      {showExam && (
        <fieldset className="flex flex-col gap-3 border-b border-rule pb-5">
          <legend className="mb-3 text-sm font-semibold">Exam paper</legend>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={id('subject')} className="text-sm text-ink-2">
              Subject
            </label>
            <input
              id={id('subject')}
              type="search"
              enterKeyHint="search"
              value={values.subject ?? ''}
              onChange={(e) => onChange('subject', e.target.value)}
              placeholder="e.g. Physics"
              className={SELECT}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={id('year')} className="text-sm text-ink-2">
              Year
            </label>
            <select
              id={id('year')}
              value={values.year ?? ''}
              onChange={(e) => onChange('year', e.target.value)}
              className={SELECT}
            >
              <option value="">Any year</option>
              {examYears().map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor={id('language')} className="text-sm font-semibold">
          Language
        </label>
        <select
          id={id('language')}
          value={values.language ?? ''}
          onChange={(e) => onChange('language', e.target.value)}
          className={SELECT}
        >
          <option value="">Any language</option>
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      {categories.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Subject area</legend>
          <div className="flex flex-col">
            {[{ id: '', name: 'All subject areas', slug: '' }, ...categories].map((c) => (
              <label
                key={c.slug || 'all'}
                className="flex min-h-11 pointer-fine:min-h-9 cursor-pointer items-center gap-3 text-sm"
              >
                <input
                  type="radio"
                  name={id('category')}
                  value={c.slug}
                  checked={(values.category ?? '') === c.slug}
                  onChange={() => onChange('category', c.slug)}
                  className="size-4 accent-[var(--ink)]"
                />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
