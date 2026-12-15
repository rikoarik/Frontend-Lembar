'use client';

import { useTranslations } from 'next-intl';
import { LocaleSwitcher } from '@/src/i18n/LocaleSwitcher';
import Logo from '@/app/components/marketing/Logo';
import { ArrowLeft2 } from 'iconsax-react';
import styles from '../account.module.css';
import Link from 'next/link';
import type { ReactNode } from 'react';

type AuthFormShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  foot?: ReactNode;
};

export default function AuthFormShell({
  eyebrow,
  title,
  description,
  children,
  foot,
}: AuthFormShellProps) {
  const t = useTranslations('auth');
  const common = useTranslations('common');
  return (
    <main
      id="main"
      className="mx-auto flex min-h-screen w-full max-w-reading-max flex-col gap-6 px-margin-mobile py-unit-8 md:px-10 md:py-unit-12"
    >
      <div className={styles.toolbar}>
        <Link href="/" aria-label={t('backToHome')}>
          <span className="hidden lg:inline-flex items-center gap-2">
            <ArrowLeft2 color="currentColor" size={16} aria-hidden />
            {t('backToHome')}
          </span>
          <span className="inline-flex lg:hidden items-center gap-2 text-xl font-bold tracking-tight">
            <Logo variant="mark" alt="" width={30} height={30} />
            {common('brand')}
          </span>
        </Link>
        <LocaleSwitcher compact />
      </div>
      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          {eyebrow ? (
            <span className="font-label-semibold text-label-semibold text-secondary">
              {eyebrow}
            </span>
          ) : null}
          <h1 className="font-h2 text-h2 text-ink">{title}</h1>
          {description ? (
            <p className="font-body-default text-body-default text-secondary">{description}</p>
          ) : null}
        </div>
        {children}
        {foot && <div className={styles.foot}>{foot}</div>}
      </section>
    </main>
  );
}
