'use client';

import styles from './account.module.css';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

type AuthShellProps = {
  side: ReactNode;
  children: ReactNode;
};

export default function AuthShell({ side, children }: AuthShellProps) {
  const t = useTranslations('auth');
  return (
    <div className={styles.account + ' grid min-h-screen grid-cols-1 lg:grid-cols-[43%_57%]'}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-white"
      >
        {t('skipToForm')}
      </a>
      {side}
      {children}
    </div>
  );
}
