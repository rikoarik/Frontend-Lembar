import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth');
  return {
    title: { absolute: t('register.metaTitle') },
    robots: { index: false, follow: false },
    description: t('register.metaDescription'),
  };
}

export default function DaftarLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
