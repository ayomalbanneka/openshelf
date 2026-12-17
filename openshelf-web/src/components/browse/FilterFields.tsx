'use client';
import { useTranslations } from 'next-intl';
import { examYears, type Filters } from '@/lib/browse-params';
import type { Taxonomy } from '@/lib/taxonomy';
import { LanguageOptions } from '@/components/taxonomy/LanguageOptions';
import { LevelOptions } from '@/components/taxonomy/LevelOptions';
import { CurriculumOptions } from '@/components/taxonomy/CurriculumOptions';
import { SubjectOptions } from '@/components/taxonomy/SubjectOptions';

const SELECT =
  'h-11 pointer-fine:h-10 w-full rounded-control border border-field bg-surface px-3 text-base sm:text-sm text-ink';

/** The filter controls, shared by the desktop column and the phone sheet. */
export function FilterFields({
  values,
  onChange,
  taxonomy,
  showExam,
  idPrefix,
}: {
  values: Filters;
  /** Called with only the keys that changed. */
  onChange: (changes: Filters) => void;
  taxonomy: Taxonomy;
  showExam: boolean;
  idPrefix: string;
}) {
  const t = useTranslations('browse');
  const id = (k: string) => `${idPrefix}-${k}`;
  const set = (k: keyof Filters) => (e: { target: { value: string } }) =>
    onChange({ [k]: e.target.value });

  // A new level drops a curriculum that isn't offered at it (A/L with a GCSE filter finds nothing).
  const setLevel = (e: { target: { value: string } }) => {
    const level = e.target.value;
    const curriculum = taxonomy.curricula.find((c) => c.slug === values.curriculum);
    const keep = !level || !curriculum || curriculum.levels.includes(level as never);
    onChange(keep ? { level } : { level, curriculum: '' });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id('level')} className="text-sm font-semibold">
          {t('level')}
        </label>
        <select id={id('level')} value={values.level ?? ''} onChange={setLevel} className={SELECT}>
          <option value="">{t('anyLevel')}</option>
          <LevelOptions />
        </select>
      </div>

      {taxonomy.curricula.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={id('curriculum')} className="text-sm font-semibold">
            {t('curriculum')}
          </label>
          <select
            id={id('curriculum')}
            value={values.curriculum ?? ''}
            onChange={set('curriculum')}
            className={SELECT}
          >
            <option value="">{t('anyCurriculum')}</option>
            <CurriculumOptions
              curricula={taxonomy.curricula}
              level={values.level || undefined}
              valueKey="slug"
            />
          </select>
        </div>
      )}

      {taxonomy.categories.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={id('category')} className="text-sm font-semibold">
            {t('subject')}
          </label>
          <select
            id={id('category')}
            value={values.category ?? ''}
            onChange={set('category')}
            className={SELECT}
          >
            <option value="">{t('allSubjects')}</option>
            <SubjectOptions
              categories={taxonomy.categories}
              valueKey="slug"
              includeRoots
              keep={values.category}
            />
          </select>
        </div>
      )}

      {showExam && (
        <fieldset className="flex flex-col gap-3 border-b border-rule pb-5">
          <legend className="mb-3 text-sm font-semibold">{t('examPaper')}</legend>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={id('subject')} className="text-sm text-ink-2">
              {t('examSubject')}
            </label>
            <input
              id={id('subject')}
              type="search"
              enterKeyHint="search"
              value={values.subject ?? ''}
              onChange={set('subject')}
              placeholder={t('examSubjectPlaceholder')}
              className={SELECT}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={id('year')} className="text-sm text-ink-2">
              {t('year')}
            </label>
            <select
              id={id('year')}
              value={values.year ?? ''}
              onChange={set('year')}
              className={SELECT}
            >
              <option value="">{t('anyYear')}</option>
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
          {t('language')}
        </label>
        <select
          id={id('language')}
          value={values.language ?? ''}
          onChange={set('language')}
          className={SELECT}
        >
          <option value="">{t('anyLanguage')}</option>
          <LanguageOptions />
        </select>
      </div>
    </div>
  );
}
