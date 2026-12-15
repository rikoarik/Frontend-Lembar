import Link from 'next/link';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Add, ArrowRight } from 'iconsax-react';
import { fetchPublicPlans } from '@/src/lib/api/plans';
import { marketingMetadata } from '@/src/lib/marketing/marketingMetadata';
import JsonLd from '@/app/components/marketing/JsonLd';
import { ProductPage } from '../ProductPage';
import PlanCatalog from './PlanCatalog';
import styles from '../home.module.css';
import section from '../sections.module.css';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pricing.meta');
  return marketingMetadata('harga', {
    title: t('title'),
    description: t('description'),
    canonical: '/harga',
  });
}

export default async function HargaPage() {
  const [plans, t] = await Promise.all([fetchPublicPlans(), getTranslations('pricing')]);
  const arrow = <ArrowRight size={19} color="currentColor" aria-hidden />;
  return (
    <>
      <JsonLd
        schema={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': 'https://app.lembar.web.id/harga#webpage',
          url: 'https://app.lembar.web.id/harga',
          name: t('schema.webPageName'),
          description: t('schema.webPageDescription'),
        }}
      />
      <ProductPage>
        <section className={section.pricing}>
          <div className={styles.wrap}>
            <div className={styles.copy + ' ' + section.priceCopy}>
              <h1>
                <span>{t('title')}</span> <span>{t('accent')}</span>
              </h1>
              <p className={styles.lead}>{t('description')}</p>
            </div>
            <PlanCatalog plans={plans} />
          </div>
        </section>
        <section className={styles.faq}>
          <div className={styles.wrap}>
            <div>
              <h2 data-reveal>{t('faq.title')}</h2>
              <Link href="/kontak" className={styles.textLink}>
                {t('cta.contact')}
                {arrow}
              </Link>
            </div>
            <div>
              {['quota', 'billing', 'upgrade'].map((k) => (
                <details key={k}>
                  <summary>
                    {t('faq.' + k + 'Question')}
                    <Add color="currentColor" size={24} aria-hidden />
                  </summary>
                  <p>{t('faq.' + k + 'Answer')}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className={styles.final}>
          <div className={styles.wrap}>
            <h2 data-reveal>{t('cta.title')}</h2>
            <Link className={styles.primary} href="/daftar">
              {t('cta.register')}
              {arrow}
            </Link>
          </div>
        </section>
      </ProductPage>
    </>
  );
}
