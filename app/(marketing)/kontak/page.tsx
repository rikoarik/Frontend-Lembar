import { publicMetadata } from '@/src/lib/marketing/marketingMetadata';
import MarketingSubPageLayout from '@/app/components/marketing/MarketingSubPageLayout';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { ChatLink } from '../Guides';
import SchoolLeadForm from '@/src/features/leads/SchoolLeadForm';
export async function generateMetadata() {
  const t = await getTranslations('marketing.contact');
  return publicMetadata({
    title: t('title') + ' · Forma Class',
    description: t('description'),
    canonical: '/kontak',
  });
}
export default async function Page() {
  const t = await getTranslations('marketing.contact');
  const s = await getTranslations('marketing.site');
  return (
    <MarketingSubPageLayout title={t('title')} description={t('description')}>
      <div className="fc-columns">
        <div>
          <h2>{s('personal')}</h2>
          <p>{s('personalText')}</p>
          <div className="fc-actions">
            <ChatLink />
            <Link href="/bantuan" className="fc-link">
              {s('help')} →
            </Link>
          </div>
          <div className="fc-note">
            <h3>{t('routesTitle')}</h3>
            <p>{t('routesBody')}</p>
          </div>
        </div>
        <div className="fc-form" id="sekolah">
          <SchoolLeadForm />
        </div>
      </div>
    </MarketingSubPageLayout>
  );
}
