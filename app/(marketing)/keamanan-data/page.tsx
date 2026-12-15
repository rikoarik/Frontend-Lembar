import { publicMetadata } from '@/src/lib/marketing/marketingMetadata';
import MarketingSubPageLayout from '@/app/components/marketing/MarketingSubPageLayout';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

export async function generateMetadata() {
  const t = await getTranslations('marketing.security');
  return publicMetadata({
    title: t('title') + ' · Forma Class',
    description: t('description'),
    canonical: '/keamanan-data',
  });
}
export default async function Page() {
  const t = await getTranslations('marketing.security');
  const s = await getTranslations('marketing.site');
  return (
    <MarketingSubPageLayout title={t('title')} description={t('description')}>
      <div className="fc-columns">
        <div>
          <h2>{s('security')}</h2>
          <div className="fc-actions">
            <Link href="/privasi" className="fc-btn">
              {s('privacy')} →
            </Link>
            <Link className="fc-link" href="/kontak">
              {s('contact')} →
            </Link>
          </div>
        </div>
        <div className="fc-info">
          {[0, 1, 2].map((i) => (
            <section key={i}>
              <h3>{t('cards.' + i + '.title')}</h3>
              <p>{t('cards.' + i + '.body')}</p>
            </section>
          ))}
          <section>
            <h3>{t('sessionEyebrow')}</h3>
            <p>{t('sessionBody')}</p>
          </section>
        </div>
      </div>
    </MarketingSubPageLayout>
  );
}
