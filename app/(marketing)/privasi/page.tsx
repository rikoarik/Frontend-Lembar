import { publicMetadata } from '@/src/lib/marketing/marketingMetadata';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import MarketingSubPageLayout from '@/app/components/marketing/MarketingSubPageLayout';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('marketing.privacy.meta');
  return publicMetadata({
    title: t('title'),
    description: t('description'),
    canonical: '/privasi',
    socialTitle: t('ogTitle'),
    ogDescription: t('ogDescription'),
  });
}

export default async function PrivasiPage() {
  const t = await getTranslations('marketing.privacy');
  const s = await getTranslations('marketing.site');
  const sections = [0, 1, 2, 3, 4, 5];
  return (
    <MarketingSubPageLayout title={t('title')} updateDate={t('updated')}>
      <div className="fc-legal">
        <nav aria-label={s('contents')}>
          <strong>{s('contents')}</strong>
          {sections.map((i) => (
            <Link key={i} href={'#p' + (i + 1)}>
              {t('sections.' + i + '.title')}
            </Link>
          ))}
        </nav>
        <div className="fc-info">
          {sections.map((i) => (
            <section id={'p' + (i + 1)} key={i}>
              <h2>{t('sections.' + i + '.title')}</h2>
              <p>
                {[0, 1, 4].includes(i) ? (
                  <>
                    {t('sections.' + i + '.before')}
                    {i === 4 ? (
                      <a className="fc-link" href="mailto:privasi@lembar.id">
                        privasi@lembar.id
                      </a>
                    ) : (
                      <strong>{t('sections.' + i + '.strong')}</strong>
                    )}
                    {t('sections.' + i + '.after')}
                  </>
                ) : (
                  t('sections.' + i + '.body')
                )}
              </p>
            </section>
          ))}
        </div>
      </div>
    </MarketingSubPageLayout>
  );
}
