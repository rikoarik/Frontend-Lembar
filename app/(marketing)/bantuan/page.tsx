import { publicMetadata } from '@/src/lib/marketing/marketingMetadata';
import MarketingSubPageLayout from '@/app/components/marketing/MarketingSubPageLayout';
import { getTranslations } from 'next-intl/server';
import { Guides } from '../Guides';
export async function generateMetadata() {
  const t = await getTranslations('marketing.help');
  const s = await getTranslations('marketing.site');
  return publicMetadata({
    title: s('help') + ' · Forma Class',
    description: t('description'),
    canonical: '/bantuan',
  });
}
export default async function Page() {
  const t = await getTranslations('marketing.help');
  const s = await getTranslations('marketing.site');
  return (
    <MarketingSubPageLayout title={s('help')} description={t('description')}>
      <Guides />
    </MarketingSubPageLayout>
  );
}
