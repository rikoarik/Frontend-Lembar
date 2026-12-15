import { ArrowRight, ArrowDown, Folder2, DocumentText, People } from 'iconsax-react';
import Image from 'next/image';
import { ProductPage } from '../ProductPage';
import QuestionBank from './QuestionBank';
import styles from '../home.module.css';
import section from '../sections.module.css';
import { publicBrandCopy } from '@/src/lib/marketing/brandCopy';
import Link from 'next/link';
import { siteUrl } from '@/src/lib/marketing/marketingMetadata';
import { getTranslations, getLocale } from 'next-intl/server';
import { fetchMarketingPage } from '@/src/lib/marketing/fetchMarketingPage';
import { BlockRenderer, CtaList } from '@/app/components/marketing/BlockRenderer';

import JsonLd from '@/app/components/marketing/JsonLd';

export default async function UntukSekolahPage() {
  const [cmsDoc, t] = await Promise.all([
    fetchMarketingPage('untuk-sekolah'),
    getTranslations('marketing.school'),
  ]);
  const s = await getTranslations('marketing.site');
  const sekolahSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${siteUrl}/untuk-sekolah#webpage`,
    url: `${siteUrl}/untuk-sekolah`,
    name: t('schemaName'),
    description: t('schemaDescription'),
    inLanguage: await getLocale(),
  };
  const blocks = cmsDoc?.blocks ?? [];
  const hero = blocks.find((block) => block.type === 'hero');
  const content = blocks.filter((block) => block.type !== 'hero' && block.type !== 'final_cta');
  const closing = blocks.filter((block) => block.type === 'final_cta');
  const arrow = <ArrowRight size={19} color="currentColor" aria-hidden />;
  return (
    <>
      <JsonLd schema={sekolahSchema} />
      <ProductPage>
        <section className={styles.intro} data-block-type="hero" data-block-id={hero?.id}>
          <div className={styles.wrap}>
            <div className={section.schoolArt}>
              <Image
                alt=""
                src="/forma/school.webp"
                width={1024}
                height={683}
                fetchPriority="high"
                loading="eager"
                unoptimized
              />
            </div>
            <div className={styles.copy}>
              <h1 className={section.schoolTitle}>
                {hero?.heading ? (
                  publicBrandCopy(hero.heading)
                ) : (
                  <>
                    <span>{t('heroTitle')}</span> <span>{t('heroEnd')}</span>
                  </>
                )}
              </h1>
              <p className={styles.lead}>
                {hero?.body ? publicBrandCopy(hero.body) : t('heroBody')}
              </p>
              <div className={styles.actions}>
                {hero?.ctas?.some((cta) => cta.enabled) ? (
                  <CtaList ctas={hero.ctas} />
                ) : (
                  <Link className={styles.primary} href="/kontak#sekolah">
                    {t('heroCta')}
                    {arrow}
                  </Link>
                )}
                <a href="#bank-soal" className={styles.secondary}>
                  {t('view')}
                  <ArrowDown size={18} color="currentColor" aria-hidden />
                </a>
              </div>
            </div>
          </div>
        </section>
        <section id="bank-soal" className={styles.wrap + ' ' + section.schoolDemo}>
          <div>
            <h2 data-reveal>{t('featuresTitle')}</h2>
            <p>{t('bankHint')}</p>
            {[Folder2, DocumentText, People].map((Icon, i) => (
              <div className={section.feature} key={i}>
                <Icon color="currentColor" size={23} aria-hidden />
                <div>
                  <h3>{t('features.' + i + '.title')}</h3>
                  <p>{t('features.' + i + '.body')}</p>
                </div>
              </div>
            ))}
          </div>
          <QuestionBank />
        </section>
        <BlockRenderer blocks={content} />
        <section className={section.pilot}>
          <div className={styles.wrap}>
            <div>
              <h2 data-reveal>{t('pilotTitle')}</h2>
              <p>{t('pilotBody')}</p>
            </div>
            <ol>
              {[0, 1, 2].map((i) => (
                <li key={i} data-reveal>
                  <span aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{t('pilotSteps.' + i + '.title')}</h3>
                    <p>{t('pilotSteps.' + i + '.body')}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="fc-wrap fc-columns fc-section">
          <div>
            <h2>{s('roleTitle')}</h2>
            <div className="fc-info">
              <details>
                <summary>{s('schoolQuestion')}</summary>
                <p>{s('schoolAnswer')}</p>
              </details>
            </div>
            <Link href="/keamanan-data" className="fc-link">
              {s('security')} {arrow}
            </Link>
          </div>
          <div className="fc-info">
            {[0, 1, 2].map((i) => (
              <details key={i}>
                <summary>{s('role' + i)}</summary>
                <p>{s('roleInfo' + i)}</p>
              </details>
            ))}
          </div>
        </section>
        {closing.length ? (
          <BlockRenderer blocks={closing} />
        ) : (
          <section className={styles.final}>
            <div className={styles.wrap}>
              <h2 data-reveal>{t('finalTitle')}</h2>
              <Link className={styles.primary} href="/kontak#sekolah">
                {t('finalCta')}
                {arrow}
              </Link>
            </div>
          </section>
        )}
      </ProductPage>
    </>
  );
}
