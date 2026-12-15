import Link from 'next/link';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchMarketingPage } from '@/src/lib/marketing/fetchMarketingPage';
import { BlockRenderer, CtaList } from '@/app/components/marketing/BlockRenderer';
import { getMarketingSession } from '@/src/lib/api/marketingSession';
import JsonLd from '@/app/components/marketing/JsonLd';
import { publicBrandCopy } from '@/src/lib/marketing/brandCopy';
import { PaperBook } from './PaperBook';
import { LessonDemo } from './LessonDemo';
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

  const arrow = (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </svg>
  );
  const features = [
    'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
    'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6v6h6M8 12h8m-8 4h5',
    'M14 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8M9 15l.8-4L19 1.8l3.2 3.2-9.2 9.2L9 15Z',
    'M6 8V3h12v5M6 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6zM17 11h1',
  ];

  return (
    <>
      <JsonLd schema={homeSchema} />
      <div className={styles.home}>
        <section
          className={styles.intro}
          data-block-type="hero"
          data-block-id={hero?.id}
          data-theme={hero?.theme}
        >
          <div className={styles.wrap}>
            <div className={styles.copy}>
              <p className={styles.kicker}>
                {customHero && hero.eyebrow ? publicBrandCopy(hero.eyebrow) : th('eyebrow')}
              </p>
              {customHero && hero.heading ? (
                <h1>{publicBrandCopy(hero.heading)}</h1>
              ) : (
                <h1>
                  {th('title')} <span>{th('lineTwo')}</span>{' '}
                  <em>
                    {th('accent')}
                    <svg viewBox="0 0 360 18" preserveAspectRatio="none" aria-hidden>
                      <path d="M2 14Q135 -5 300 4Q347 6 358 12Q189 3 7 18Z" fill="currentColor" />
                    </svg>
                  </em>
                </h1>
              )}
              <p className={styles.lead}>
                {customHero && hero.body ? publicBrandCopy(hero.body) : th('body')}
              </p>
              <div className={styles.actions}>
                {hero?.ctas?.length ? (
                  <CtaList ctas={hero.ctas} />
                ) : (
                  <Link href={primaryHref} className={styles.primary}>
                    {primaryLabel}
                    {arrow}
                  </Link>
                )}
                {!hero?.ctas?.some((cta) => cta.enabled && cta.href === '#contoh-hasil') && (
                  <a href="#contoh-hasil" className={styles.watch}>
                    <svg aria-hidden width="23" height="23" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6" />
                      <path d="M10 7.8v8.4l6.5-4.2z" fill="currentColor" />
                    </svg>
                    {th('secondaryCta')}
                  </a>
                )}
              </div>
            </div>
            <PaperBook />
          </div>
        </section>
        {!hasBlock('product_proof') && (
          <ul className={styles.strip}>
            {features.map((path, i) => (
              <li key={path}>
                <svg
                  aria-hidden
                  width="27"
                  height="27"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={path} />
                </svg>
                {th(`features.${i}.title`)}
              </li>
            ))}
          </ul>
        )}
        <LessonDemo title={hasBlock('workflow') ? th('demo.title') : th('howTitle')} />
        <BlockRenderer blocks={contentBlocks} />
        <section className={styles.plans}>
          <div className={styles.wrap}>
            <div>
              <p className={styles.kicker}>{th('packages')}</p>
              <h2>{t(plans.length ? 'title' : 'emptyTitle')}</h2>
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
                <p>{t('emptyBody')}</p>
              )}
              <Link href="/harga" className={styles.textLink}>
                {t(plans.length ? 'details' : 'viewPlans')} {arrow}
              </Link>
            </div>
          </div>
        </section>
        {!hasBlock('faq') && !hasBlock('trust') && (
          <section className={styles.faq}>
            <div className={styles.wrap}>
              <div>
                <p className={styles.kicker}>{th('faqLabel')}</p>
                <h2>{th('whyTitle')}</h2>
                <Link href="/faq" className={styles.textLink}>
                  {th('more')} {arrow}
                </Link>
              </div>
              <div>
                {[0, 1, 2, 3].map((i) => (
                  <details key={i}>
                    <summary>{th(`benefits.${i}.title`)}</summary>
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
            <div className={styles.fold} aria-hidden>
              <span />
              <span />
            </div>
            <div>
              <p>{th('tagline')}</p>
              <h2>{th('finalTitle')}</h2>
              <Link href={primaryHref} className={styles.primary}>
                {session ? th('finalCtaSession') : th('finalCta')}
                {arrow}
              </Link>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
