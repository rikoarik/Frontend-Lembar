import { publicMetadata } from '@/src/lib/marketing/marketingMetadata';
import MarketingSubPageLayout from '@/app/components/marketing/MarketingSubPageLayout';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Worksheet } from '../Worksheet';
export async function generateMetadata() {
  const t = await getTranslations('marketing.about');
  return publicMetadata({
    title: t('titleLine1') + ' ' + t('titleLine2') + ' · Forma Class',
    description: t('description'),
    canonical: '/tentang',
  });
}
export default async function Page() {
  const t = await getTranslations('marketing.about');
  const s = await getTranslations('marketing.site');
  return (
    <MarketingSubPageLayout
      title={t('titleLine1') + ' ' + t('titleLine2')}
      description={t('description')}
    >
      <div className="fc-columns">
        <Worksheet />
        <div>
          <h2>{s('how')}</h2>
          <p>{t('missionBody')}</p>
          <div className="fc-actions">
            <Link href="/contoh-soal" className="fc-btn">
              {s('browse')} →
            </Link>
            <Link href="/kontak" className="fc-link">
              {s('contact')} →
            </Link>
          </div>
        </div>
      </div>
    </MarketingSubPageLayout>
  );
}
