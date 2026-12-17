import { useTranslations } from 'next-intl';

export function SkipLink() {
  const t = useTranslations('nav');
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:rounded-control focus:bg-ink focus:px-4 focus:py-3 focus:text-paper focus:font-semibold"
    >
      {t('skip')}
    </a>
  );
}
