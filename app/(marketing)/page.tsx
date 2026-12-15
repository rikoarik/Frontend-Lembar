import { ProductPage } from './ProductPage';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getTranslations, getLocale } from 'next-intl/server';
import { fetchMarketingPage } from '@/src/lib/marketing/fetchMarketingPage';
import { BlockRenderer, CtaList } from '@/app/components/marketing/BlockRenderer';
import { getMarketingSession } from '@/src/lib/api/marketingSession';
import JsonLd from '@/app/components/marketing/JsonLd';
import { publicBrandCopy } from '@/src/lib/marketing/brandCopy';
import { Worksheet } from './Worksheet';
import { menu } from '@/src/lib/marketing/menu';
import QuestionBank from './untuk-sekolah/QuestionBank';
import { ArrowRight, Add, Book1, TickCircle, DocumentText } from 'iconsax-react';
import { LessonExample, SampleDownload } from './LessonExample';
import styles from './home.module.css';
import { marketingMetadata, siteUrl } from '@/src/lib/marketing/marketingMetadata';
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
    title: { absolute: typeof metadata.title === 'string' ? metadata.title : t('title') },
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

const HOME_SCHEMA = (description: string, pageName: string, inLanguage: string) => [
  {
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: 'Forma Class',
    url: siteUrl,
    logo: `${siteUrl}/forma/mark.svg`,
  },
  {
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: 'Forma Class',
    url: siteUrl,
    inLanguage,
    publisher: { '@id': `${siteUrl}/#organization` },
  },
  {
    '@type': 'SoftwareApplication',
    '@id': `${siteUrl}/#software`,
    name: 'Forma Class',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    url: siteUrl,
    description,
    inLanguage,
    publisher: { '@id': `${siteUrl}/#organization` },
  },
  {
    '@type': 'WebPage',
    '@id': `${siteUrl}/#webpage`,
    url: siteUrl,
    name: pageName,
    inLanguage,
    isPartOf: { '@id': `${siteUrl}/#website` },
    about: { '@id': `${siteUrl}/#software` },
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
  const tSite = await getTranslations('marketing.site');
  const { number } = await getLocaleFormat();
  const primaryHref = session?.homePath ?? '/daftar';
  const primaryLabel = session ? th('primaryCtaSession') : th('primaryCta');
  const homeSchema = HOME_SCHEMA(th('schemaDescription'), th('schemaPageName'), await getLocale());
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
          className="fc-hero"
          data-block-type="hero"
          data-block-id={hero?.id}
          data-theme={hero?.theme}
        >
          <div className="fc-wrap">
            <div>
              <p className="fc-kicker">
                <Book1 color="currentColor" size={20} aria-hidden />
                {customHero && hero.eyebrow ? publicBrandCopy(hero.eyebrow) : tSite('eyebrow')}
              </p>
              <h1>
                {customHero && hero.heading ? (
                  publicBrandCopy(hero.heading)
                ) : (
                  <>
                    {th('title')}
                    <br /> {th('line')} <em>{th('accent')}</em>
                  </>
                )}
              </h1>
              <p className="fc-lead">
                {customHero && hero.body ? publicBrandCopy(hero.body) : th('body')}
              </p>
              <div className="fc-actions">
                {heroActions.length ? (
                  <CtaList ctas={heroActions} />
                ) : (
                  <Link href={primaryHref} className="fc-btn" data-tracking="home-start">
                    {primaryLabel}
                    {arrow}
                  </Link>
                )}
                {!heroActions.some((cta) => cta.href === '#contoh-hasil') && (
                  <a href="#contoh-hasil" className="fc-alt" data-tracking="home-example">
                    <DocumentText color="currentColor" size={19} aria-hidden />
                    {th('secondaryCta')}
                  </a>
                )}
              </div>
              <div className="fc-checks">
                {[1, 2, 3].map((i) => (
                  <span key={i}>
                    <TickCircle color="currentColor" size={17} aria-hidden />
                    {tSite('tag' + i)}
                  </span>
                ))}
              </div>
            </div>
            <Worksheet />
          </div>
        </section>
        <LessonExample title={th('howTitle')} />
        <section className="fc-wrap fc-section fc-columns">
          <div>
            <h2 data-reveal>{tSite('featureTitle')}</h2>
            <p className="fc-lead">{tSite('featureText')}</p>
          </div>
          <div className="fc-list">
            {Object.entries(menu.products).map(([k, url], i) => (
              <Link key={k} href={url}>
                <small>0{i + 1}</small>
                {tSite(k)}
                {arrow}
              </Link>
            ))}
          </div>
        </section>
        <section className="fc-output">
          <div className="fc-wrap fc-section fc-columns">
            <div className="fc-print-stack" data-reveal>
              <div>
                <strong>{tSite('step2')}</strong>
                <span>{tSite('name')} ____________________</span>
                <b>1. {tSite('q0')}</b>
                <div className="fc-fraction" role="img" aria-label={tSite('diagram')}>
                  {Array.from({ length: 8 }, (_, i) => (
                    <span key={i} />
                  ))}
                </div>
                <span>A. ¼　 B. ⅜　 C. ⅝　 D. ¾</span>
              </div>
              <div>
                <strong>{tSite('step3')}</strong>
                <b>1. B · ⅜</b>
                <span>{tSite('why0')}</span>
              </div>
            </div>
            <div>
              <span className="fc-kicker">{tSite('paperLabel')}</span>
              <h2>{tSite('outputTitle')}</h2>
              <p className="fc-lead">{tSite('outputLead')}</p>
              <div className="fc-actions">
                <Link className="fc-btn" href="/ujian-online">
                  {tSite('examLabel')}
                  {arrow}
                </Link>
                <SampleDownload />
              </div>
              <small>{tSite('demoCaption')}</small>
            </div>
          </div>
        </section>
        <section className="fc-school">
          <div className="fc-wrap fc-section fc-columns">
            <div>
              <div className="fc-kicker">{tSite('school')}</div>
              <h2 data-reveal>{tSite('schoolTitle')}</h2>
              <p className="fc-lead">{tSite('schoolText')}</p>
              <div className="fc-actions">
                <Link className="fc-btn" href="/untuk-sekolah">
                  {tSite('read')} {arrow}
                </Link>
              </div>
            </div>
            <QuestionBank />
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
        {!hasBlock('faq') && (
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
