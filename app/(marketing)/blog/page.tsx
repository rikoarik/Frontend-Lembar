import { publicMetadata } from '@/src/lib/marketing/marketingMetadata';
import MarketingSubPageLayout from '@/app/components/marketing/MarketingSubPageLayout';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { pages } from '@/src/lib/marketing/menu';
export async function generateMetadata() {
  const t = await getTranslations('marketing.site');
  return publicMetadata({
    title: t('notes') + ' · Forma Class',
    description: t('notesIntro'),
    canonical: '/blog',
  });
}
export default async function Page() {
  const t = await getTranslations('marketing.site');
  const s = await getTranslations('marketing.site');
  return (
    <MarketingSubPageLayout title={t('notes')} description={t('notesIntro')}>
      <div className="fc-info fc-articles">
        {(['review', 'print', 'report'] as const).map((k, i) => (
          <article id={k} key={k}>
            <span className="fc-kicker">{s(k)}</span>
            <h2>{s('article' + i)}</h2>
            <p>{s('intro' + i)}</p>
            <p>{s('body' + i)}</p>
            <p>{s('end' + i)}</p>
            <Link className="fc-link" href={pages[k]}>
              {s('open')} →
            </Link>
          </article>
        ))}
      </div>
    </MarketingSubPageLayout>
  );
}
