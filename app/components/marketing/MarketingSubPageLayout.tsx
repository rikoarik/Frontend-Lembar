import type { ReactNode } from 'react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
export default async function MarketingSubPageLayout({
  title,
  description,
  badge,
  updateDate,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  badge?: string;
  updateDate?: string;
  children: ReactNode;
}) {
  const t = await getTranslations('marketing.subpage');
  return (
    <article className="fc-sub">
      <div className="fc-wrap">
        <Link className="fc-link" href="/">
          ← {t('backHome')}
        </Link>
        <div className="fc-subtitle">
          {badge && <span className="fc-kicker">{badge}</span>}
          <h1 className="fc-title">{title}</h1>
          {description && <p className="fc-lead">{description}</p>}
          {updateDate && <p className="fc-lead">{updateDate}</p>}
        </div>
        {children}
      </div>
    </article>
  );
}
