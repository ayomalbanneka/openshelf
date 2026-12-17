import { Search } from 'lucide-react';
import { examYears } from '@/lib/browse-params';
import { buttonClasses } from '@/components/ui/Button';
import { useTranslations } from 'next-intl';

const FIELD = 'h-12 w-full rounded-control border border-field bg-surface px-3 text-base text-ink';

/**
 * Find a past paper by subject and year. A plain GET form to /browse, so it
 * works before any JavaScript has loaded.
 */
export function ExamFinder() {
  const t = useTranslations('landing');
  return (
    <form
      action="/browse"
      method="get"
      className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-end"
    >
      <input type="hidden" name="type" value="EXAM_PAPER" />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="finder-subject" className="text-sm font-semibold">
          {t('finderSubject')}
        </label>
        <input
          id="finder-subject"
          name="subject"
          type="text"
          autoComplete="off"
          placeholder={t('finderPlaceholder')}
          className={FIELD}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="finder-year" className="text-sm font-semibold">
          {t('finderYear')}
        </label>
        <select id="finder-year" name="year" defaultValue="" className={FIELD}>
          <option value="">{t('finderAnyYear')}</option>
          {examYears().map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className={buttonClasses({ className: 'min-h-12 text-base' })}>
        <Search className="size-5" aria-hidden />
        {t('finderSubmit')}
      </button>
    </form>
  );
}
