'use client';

import { ArrowDown2, Global } from 'iconsax-react';

import { useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { locales, type Locale } from './config';
import { setLocale } from './actions';

const SHORT_LABEL: Record<Locale, string> = {
  id: 'ID',
  en: 'EN',
};

export function LocaleSwitcher({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const t = useTranslations('common.language');
  const activeLocale = useLocale() as Locale;
  const [isPending, startTransition] = useTransition();

  const selectLocale = (next: Locale) => {
    if (next === activeLocale || isPending) return;
    startTransition(() => {
      void setLocale(next);
    });
  };

  if (compact)
    return (
      <label className={className}>
        <select
          className="cursor-pointer appearance-none border-none bg-transparent bg-none py-2 pl-1 pr-5 text-base font-semibold"
          aria-label={t('label')}
          value={activeLocale}
          disabled={isPending}
          onChange={(e) => selectLocale(e.target.value as Locale)}
        >
          {locales.map((locale) => (
            <option className="text-brand-ink" key={locale} value={locale} aria-label={t(locale)}>
              {SHORT_LABEL[locale]}
            </option>
          ))}
        </select>
        <ArrowDown2
          className="-ml-6 pointer-events-none"
          color="currentColor"
          size={15}
          aria-hidden
        />
      </label>
    );
  return (
    <div
      className={[
        'inline-flex shrink-0 items-center rounded-lg border border-[#e6dfd4] bg-[#fbf8f2] p-1 shadow-[0_1px_2px_rgba(23,23,23,0.05)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      role="group"
      aria-label={t('label')}
      aria-busy={isPending || undefined}
    >
      <span
        aria-hidden="true"
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[17px] text-brand-sage"
      >
        <Global color="currentColor" size={17} aria-hidden />
      </span>
      <div className="flex items-center gap-0.5">
        {locales.map((locale) => {
          const active = activeLocale === locale;
          return (
            <button
              key={locale}
              type="button"
              aria-pressed={active}
              aria-label={t(locale)}
              title={t(locale)}
              disabled={isPending}
              onClick={() => selectLocale(locale)}
              className={[
                'inline-flex h-7 min-w-8 items-center justify-center rounded-md px-1.5 text-[11px] font-semibold tracking-[0.06em] transition-all duration-200',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-focus',
                'disabled:cursor-wait disabled:opacity-60',
                active
                  ? 'bg-brand-accent text-white shadow-[0_1px_2px_rgba(23,23,23,0.18)]'
                  : 'text-brand-ink-muted hover:bg-white hover:text-brand-accent active:scale-[0.96]',
              ].join(' ')}
            >
              <span aria-hidden="true">{SHORT_LABEL[locale]}</span>
            </button>
          );
        })}
      </div>
      <span className="sr-only" role="status">
        {isPending ? t('label') : ''}
      </span>
    </div>
  );
}
