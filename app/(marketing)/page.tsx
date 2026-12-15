import { Artwork, ProductPage } from './ProductPage';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchMarketingPage } from '@/src/lib/marketing/fetchMarketingPage';
import { BlockRenderer, CtaList } from '@/app/components/marketing/BlockRenderer';
import { getMarketingSession } from '@/src/lib/api/marketingSession';
import JsonLd from '@/app/components/marketing/JsonLd';
import { publicBrandCopy } from '@/src/lib/marketing/brandCopy';
import Image from 'next/image';
import { ArrowRight, ArrowDown, Add } from 'iconsax-react';
import { LessonExample } from './LessonExample';
import styles from './home.module.css';
import { marketingMetadata } from '@/src/lib/marketing/marketingMetadata';
import { fetchPublicPlans } from '@/src/lib/api/plans';
import { getLocaleFormat } from '@/src/i18n/formatServer';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('marketing.home.meta');
  const metadata = await marketingMetadata('home', {
    title: t('title'),
    description: t('description'),
    canonical: '/',
  });

  return {
    ...metadata,
    keywords: [
      'Forma Class',
      'generator soal',
      'generator soal ai',
      'pembuat soal otomatis',

      'membuat soal dengan ai',
      'generator ujian',
      'buat soal otomatis',
      'generator soal kurikulum merdeka',
      'ai untuk guru',
      'generator soal untuk guru',
      'aplikasi buat soal',
      'software generator soal',
    ],
  };
}

const HOME_SCHEMA = (description: string, pageName: string) => [
  {
    '@type': 'Organization',
    '@id': 'https://app.lembar.web.id/#organization',
    name: 'Forma Class',
    url: 'https://app.lembar.web.id',
    logo: 'https://app.lembar.web.id/forma/mark.svg',
  },
  {
    '@type': 'WebSite',
    '@id': 'https://app.lembar.web.id/#website',
    name: 'Forma Class',
    url: 'https://app.lembar.web.id',
    inLanguage: 'id-ID',
    publisher: { '@id': 'https://app.lembar.web.id/#organization' },
  },
  {
    '@type': 'SoftwareApplication',
    '@id': 'https://app.lembar.web.id/#software',
    name: 'Forma Class',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    url: 'https://app.lembar.web.id',
    description,
    inLanguage: 'id-ID',
    publisher: { '@id': 'https://app.lembar.web.id/#organization' },
  },
  {
    '@type': 'WebPage',
    '@id': 'https://app.lembar.web.id/#webpage',
    url: 'https://app.lembar.web.id',
    name: pageName,
    inLanguage: 'id-ID',
    isPartOf: { '@id': 'https://app.lembar.web.id/#website' },
    about: { '@id': 'https://app.lembar.web.id/#software' },
  },
];

export default async function LandingPage() {
  const [session, cmsDoc, plans, t, th] = await Promise.all([
    getMarketingSession(),
    fetchMarketingPage('home'),
    fetchPublicPlans(),
    getTranslations('pricing.landing'),
    getTranslations('marketing.home'),
  ]);
  const { number } = await getLocaleFormat();
  const primaryHref = session?.homePath ?? '/daftar';
  const primaryLabel = session ? th('primaryCtaSession') : th('primaryCta');
  const homeSchema = HOME_SCHEMA(th('schemaDescription'), th('schemaPageName'));
  const blocks = (cmsDoc?.blocks ?? [])
    .filter((block) => block.type !== 'pricing')
    .map((block) => ({
      ...block,
      ctas: block.ctas?.map((cta) => {
        if (cta.external || !['/register', '/daftar'].includes(cta.href)) return cta;
        return session
          ? { ...cta, href: primaryHref, label: primaryLabel, accessibleLabel: primaryLabel }
          : { ...cta, href: primaryHref };
      }),
    }));
  const hero = blocks.find((block) => block.type === 'hero');
  const customHero =
    hero &&
    !(
      hero.heading === 'Asesmen kurikulum yang rapi' &&
      hero.body === 'Buat, review, dan cetak asesmen dengan alur kerja yang jelas.'
    );
  const contentBlocks = blocks.filter(
    (block) => block.type !== 'hero' && block.type !== 'final_cta',
  );
  const finalBlocks = blocks.filter((block) => block.type === 'final_cta');
  const hasBlock = (type: string) => contentBlocks.some((block) => block.type === type);

  const arrow = <ArrowRight color="currentColor" size={20} aria-hidden />;
  const heroActions = hero?.ctas?.filter((cta) => cta.enabled) ?? [];
  return (
    <>
      <JsonLd schema={homeSchema} />
      <ProductPage>
        <section
          className={styles.intro}
          data-block-type="hero"
          data-block-id={hero?.id}
          data-theme={hero?.theme}
        >
          <div className={styles.wrap}>
            <Artwork>
              <Image
                src="/forma/folder.webp"
                alt=""
                width={1254}
                height={1254}
                loading="eager"
                fetchPriority="high"
                unoptimized
              />
            </Artwork>
            <div className={styles.copy}>
              {customHero && hero.eyebrow && <p>{publicBrandCopy(hero.eyebrow)}</p>}
              <h1 className={customHero && hero.heading ? styles.custom : styles.productTitle}>
                {customHero && hero.heading ? (
                  publicBrandCopy(hero.heading)
                ) : (
                  <>
                    <span>{th('title')}</span> <span>{th('accent')}</span>
                  </>
                )}
              </h1>
              <p className={styles.lead}>
                {customHero && hero.body ? publicBrandCopy(hero.body) : th('body')}
              </p>
              <div className={styles.actions}>
                {heroActions.length ? (
                  <CtaList ctas={heroActions} />
                ) : (
                  <Link href={primaryHref} className={styles.primary}>
                    {primaryLabel} {arrow}
                  </Link>
                )}
                {!heroActions.some((cta) => cta.href === '#contoh-hasil') && (
                  <a href="#contoh-hasil" className={styles.secondary}>
                    {th('secondaryCta')} <ArrowDown color="currentColor" size={19} aria-hidden />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
        <LessonExample title={th('howTitle')} copy={th} />
        <section className={styles.sharing}>
          <div className={styles.wrap}>
            <Image
              data-reveal="paper"
              src="/forma/worksheet.webp"
              width={1122}
              height={1402}
              alt=""
              unoptimized
            />
            <div>
              <h2 data-reveal>{th('shareTitle')}</h2>
              <p>{th('shareText')}</p>
              <Link href="/generator-soal-ai" className={styles.textLink}>
                {th('shareLink')} {arrow}
              </Link>
            </div>
          </div>
        </section>
        <BlockRenderer blocks={contentBlocks} />
        <section className={styles.plans} id="paket">
          <div className={styles.wrap}>
            <div>
              <h2 data-reveal>{plans.length ? t('title') : th('plansTitle')}</h2>
            </div>
            <div>
              {plans.length ? (
                <div className={styles.prices}>
                  {plans.map((plan) => (
                    <article key={plan.key}>
                      <h3>{plan.displayName}</h3>
                      <p>
                        {plan.priceAmount === 0
                          ? t('freePrice')
                          : number(plan.priceAmount, {
                              style: 'currency',
                              currency: plan.currency,
                              maximumFractionDigits: 0,
                            })}
                        {plan.priceAmount !== 0 && plan.billingPeriod && (
                          <small> {t(plan.billingPeriod)}</small>
                        )}
                      </p>
                      <small>
                        {plan.tokenMonthlyLimit === null
                          ? t('quotaFromCatalog')
                          : t('quotaPerMonth', { count: number(plan.tokenMonthlyLimit) })}
                      </small>
                    </article>
                  ))}
                  <article>
                    <h3>{t('schoolName')}</h3>
                    <Link href="/untuk-sekolah">
                      {t('schoolPrice')} {arrow}
                    </Link>
                    <small>{t('schoolBody')}</small>
                  </article>
                </div>
              ) : (
                <div className={styles.paths}>
                  <Link href="/harga">
                    <span>
                      {th('teacherLabel')}
                      {arrow}
                    </span>
                    <p>{th('teacherText')}</p>
                  </Link>
                  <Link href="/untuk-sekolah">
                    <span>
                      {th('schoolLink')}
                      {arrow}
                    </span>
                    <p>{th('teamText')}</p>
                  </Link>
                </div>
              )}
              {plans.length > 0 && (
                <div className={styles.links}>
                  <Link href="/harga" className={styles.textLink}>
                    {t('details')} {arrow}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
        {!hasBlock('faq') && !hasBlock('trust') && (
          <section className={styles.faq}>
            <div className={styles.wrap}>
              <div>
                <h2 data-reveal>{th('whyTitle')}</h2>
                <Link href="/faq" className={styles.textLink}>
                  {th('more')} {arrow}
                </Link>
              </div>
              <div>
                {[0, 1, 2, 3].map((i) => (
                  <details key={i}>
                    <summary>
                      {th(`benefits.${i}.title`)}
                      <Add color="currentColor" size={24} aria-hidden />
                    </summary>
                    <p>{th(`benefits.${i}.body`)}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}
        {finalBlocks.length ? (
          <BlockRenderer blocks={finalBlocks} />
        ) : (
          <section className={styles.final}>
            <div className={styles.wrap}>
              <h2 data-reveal>{th('finalTitle')}</h2>
              <Link href={primaryHref} className={styles.primary}>
                {session ? th('finalCtaSession') : th('finalCta')}
                {arrow}
              </Link>
            </div>
          </section>
        )}
      </ProductPage>
    </>
  );
}
