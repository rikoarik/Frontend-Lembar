import { publicMetadata } from '@/src/lib/marketing/marketingMetadata';
import MarketingSubPageLayout from '@/app/components/marketing/MarketingSubPageLayout';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { pages } from '@/src/lib/marketing/menu';
export async function generateMetadata() {
  const t = await getTranslations('marketing.faq');
  return publicMetadata({
    title: t('title') + ' · Forma Class',
    description: t('description'),
    canonical: '/faq',
  });
}
export default async function Page() {
  const t = await getTranslations('marketing.faq');
  const s = await getTranslations('marketing.site');
  return (
    <MarketingSubPageLayout title={t('title')} description={t('description')}>
      <div className="fc-columns">
        <div>
          <h2>{t('unansweredTitle')}</h2>
          <div className="fc-actions">
            <Link className="fc-btn" href="/bantuan">
              {s('help')} →
            </Link>
            <Link className="fc-link" href="/kontak#sekolah">
              {s('school')} →
            </Link>
          </div>
        </div>
        <div className="fc-info">
          {(['teacher', 'pricing', 'generator', 'security', 'examples', 'guide'] as const).map(
            (k, i) => (
              <details key={k}>
                <summary>{t('items.' + i + '.question')}</summary>
                <p>{t('items.' + i + '.answer')}</p>
                <Link className="fc-link" href={k === 'guide' ? '/bantuan' : pages[k]}>
                  {s(k)} →
                </Link>
              </details>
            ),
          )}
        </div>
      </div>
    </MarketingSubPageLayout>
  );
}
