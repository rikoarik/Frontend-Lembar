import Link from 'next/link';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchMarketingPage } from '@/src/lib/marketing/fetchMarketingPage';
import { BlockRenderer } from '@/app/components/marketing/BlockRenderer';
import { getMarketingSession } from '@/src/lib/api/marketingSession';
import JsonLd from '@/app/components/marketing/JsonLd';
import Logo from '@/app/components/marketing/Logo';
import LandingAssessmentDemo from '@/app/components/marketing/LandingAssessmentDemo';
import LandingFeatures from '@/app/components/marketing/LandingFeatures';
import { marketingMetadata } from '@/src/lib/marketing/marketingMetadata';
import { fetchPublicPlans, type PublicPlan } from '@/src/lib/api/plans';
import type { NumberFormat } from '@/src/i18n/formats';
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

const STEP_ICONS = ['upload_file', 'auto_awesome', 'task_alt'] as const;
const BENEFIT_KEYS = ['0', '1', '2', '3'] as const;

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

type LandingPricingCopy = {
  emptyTitle: string;
  emptyBody: string;
  viewPlans: string;
  title: string;
  body: string;
  details: string;
  freePrice: string;
  quotaPerMonth: (values: { count: string }) => string;
  quotaFromCatalog: string;
  schoolName: string;
  schoolPrice: string;
  schoolBody: string;
  perMonth: string;
  perYear: string;
  choosePlan: string;
  schoolCta: string;
};

function LivePlanCatalog({
  plans,
  copy,
  number,
}: {
  plans: PublicPlan[];
  copy: LandingPricingCopy;
  number: NumberFormat;
}) {
  if (plans.length === 0) {
    return (
      <section className="py-16 px-margin-mobile md:px-margin-desktop bg-surface-container">
        <div className="max-w-container-max mx-auto text-center">
          <h2 className="font-display-lg text-display-lg text-ink mb-4">{copy.emptyTitle}</h2>
          <p className="text-body-lead text-secondary max-w-2xl mx-auto">{copy.emptyBody}</p>
          <Link
            href="/harga"
            className="mt-6 inline-flex font-label-semibold text-burgundy underline"
          >
            {copy.viewPlans}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-margin-mobile md:px-margin-desktop bg-surface-container">
      <div className="max-w-container-max mx-auto">
        <div className="text-center mb-10">
          <h2 className="font-display-lg text-display-lg text-ink mb-4">{copy.title}</h2>
          <p className="text-body-lead text-secondary max-w-2xl mx-auto">{copy.body}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 max-w-container-max mx-auto">
          {(['free', 'pro', 'plus'] as const).map((key) => {
            const plan = plans.find((item) => item.key === key);
            if (!plan) return null;
            return (
              <article
                key={plan.key}
                className="rounded-xl border border-border-subtle bg-surface p-5 text-left"
              >
                <h3 className="font-label-large text-label-large text-ink">{plan.displayName}</h3>
                <p className="mt-2 font-h3 text-h3 text-ink">
                  {plan.priceAmount === 0
                    ? copy.freePrice
                    : number(plan.priceAmount, {
                        style: 'currency',
                        currency: plan.currency,
                        maximumFractionDigits: 0,
                      })}
                </p>
                <p className="mt-2 text-body-sm text-secondary">
                  {plan.tokenMonthlyLimit === null
                    ? copy.quotaFromCatalog
                    : copy.quotaPerMonth({ count: number(plan.tokenMonthlyLimit) })}
                </p>
                {plan.billingPeriod && plan.priceAmount > 0 && (
                  <p className="mt-1 text-caption text-brand-ink-muted">
                    {plan.billingPeriod === 'monthly' ? copy.perMonth : copy.perYear}
                  </p>
                )}
                {plan.features.length > 0 && (
                  <ul className="mt-5 grid gap-2 border-t border-brand-line pt-4 text-body-sm text-brand-ink-muted">
                    {plan.features.slice(0, 4).map((feature, index) => (
                      <li key={index} className="flex gap-2">
                        <span
                          className="material-symbols-outlined shrink-0 text-brand-sage"
                          aria-hidden="true"
                        >
                          check
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  href="/harga"
                  className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border border-brand-accent px-3 py-2 text-body-sm font-semibold text-brand-accent hover:bg-brand-accent-soft"
                >
                  {copy.choosePlan}
                </Link>
              </article>
            );
          })}
          <article className="rounded-xl border border-border-subtle bg-surface p-5 text-left">
            <h3 className="font-label-large text-label-large text-ink">{copy.schoolName}</h3>
            <p className="mt-2 font-h3 text-h3 text-ink">{copy.schoolPrice}</p>
            <p className="mt-2 text-body-sm text-secondary">{copy.schoolBody}</p>
            <Link
              href="/kontak"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border border-brand-accent px-3 py-2 text-body-sm font-semibold text-brand-accent hover:bg-brand-accent-soft"
            >
              {copy.schoolCta}
            </Link>
          </article>
        </div>
        <div className="mt-8 text-center">
          <Link href="/harga" className="font-label-semibold text-burgundy underline">
            {copy.details}
          </Link>
        </div>
      </div>
    </section>
  );
}

export default async function LandingPage() {
  const [session, cmsDoc, plans, t, th, tf] = await Promise.all([
    getMarketingSession(),
    fetchMarketingPage('home'),
    fetchPublicPlans(),
    getTranslations('pricing.landing'),
    getTranslations('marketing.home'),
    getTranslations('marketing.faq'),
  ]);
  const { number } = await getLocaleFormat();
  const pricingCopy: LandingPricingCopy = {
    emptyTitle: t('emptyTitle'),
    emptyBody: t('emptyBody'),
    viewPlans: t('viewPlans'),
    title: t('title'),
    body: t('body'),
    details: t('details'),
    freePrice: t('freePrice'),
    quotaPerMonth: ({ count }) => t('quotaPerMonth', { count }),
    quotaFromCatalog: t('quotaFromCatalog'),
    schoolName: t('schoolName'),
    schoolPrice: t('schoolPrice'),
    schoolBody: t('schoolBody'),
    perMonth: t('perMonth'),
    perYear: t('perYear'),
    choosePlan: t('choosePlan'),
    schoolCta: t('schoolCta'),
  };
  const primaryHref = session?.homePath ?? '/daftar';
  const primaryLabel = session ? th('primaryCtaSession') : th('primaryCta');
  const homeSchema = HOME_SCHEMA(th('schemaDescription'), th('schemaPageName'));
  const preview = (
    <figure
      id="contoh-hasil"
      className="min-w-0 scroll-mt-24 overflow-hidden rounded-2xl border border-brand-line bg-brand-surface-raised text-brand-ink shadow-md"
      aria-label={th('preview.label')}
    >
      <div className="flex items-center justify-between gap-3 border-b border-brand-line bg-brand-paper px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Logo variant="mark" alt="" width={24} height={24} />
          <span className="truncate text-body-sm font-semibold text-brand-accent">
            {th('preview.workspace')}
          </span>
        </div>
        <span className="shrink-0 rounded-full bg-brand-accent-soft px-2.5 py-1 text-caption font-semibold text-brand-accent">
          {th('preview.draft')}
        </span>
      </div>
      <div className="grid gap-4 p-4 sm:p-6">
        <div className="rounded-lg border border-brand-line bg-brand-paper p-4">
          <p className="text-caption font-semibold text-brand-sage">{th('preview.sourceLabel')}</p>
          <p className="mt-1 text-body-sm font-semibold">{th('preview.source')}</p>
        </div>
        <div className="rounded-lg border border-brand-line p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-caption font-semibold text-brand-sage">
              {th('preview.questionLabel')}
            </p>
            <span className="text-caption text-brand-ink-muted">{th('preview.questionType')}</span>
          </div>
          <p className="mt-3 text-body-default font-semibold">{th('preview.question')}</p>
          <ol className="mt-4 grid gap-2 text-body-sm">
            {(['0', '1', '2', '3'] as const).map((key) => (
              <li
                key={key}
                className={`flex gap-2 rounded-md border px-3 py-2 ${key === '1' ? 'border-brand-sage bg-brand-accent-soft' : 'border-brand-line'}`}
              >
                <span className="font-semibold">{String.fromCharCode(65 + Number(key))}.</span>
                <span>{th(`preview.options.${key}`)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-caption font-semibold text-brand-accent">
          {(['print', 'pdf', 'share'] as const).map((key) => (
            <span key={key} className="rounded-md border border-brand-line px-2 py-2.5">
              {th(`preview.outputs.${key}`)}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="border-t border-brand-line bg-brand-paper px-4 py-3 text-caption text-brand-ink-muted sm:px-6">
        {th('preview.caption')}
      </figcaption>
    </figure>
  );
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
  // Upgrade only the original seed copy; preserve custom published content and CTAs.
  const homeHero =
    hero?.heading === 'Asesmen kurikulum yang rapi' &&
    hero.body === 'Buat, review, dan cetak asesmen dengan alur kerja yang jelas.'
      ? { ...hero, eyebrow: th('eyebrow'), heading: th('title'), body: th('body') }
      : hero;
  const contentBlocks = blocks.filter(
    (block) => block.type !== 'hero' && block.type !== 'final_cta',
  );
  const finalBlocks = blocks.filter((block) => block.type === 'final_cta');
  const hasBlock = (type: string) => contentBlocks.some((block) => block.type === type);

  return (
    <>
      <JsonLd schema={homeSchema} />
      <div className="flex-grow bg-brand-paper">
        {homeHero ? (
          <BlockRenderer blocks={[homeHero]} heroPreview={preview} />
        ) : (
          <section className="mx-auto max-w-container-max px-margin-mobile py-16 md:px-8 lg:py-24">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="min-w-0">
                <p className="mb-5 inline-flex rounded-full bg-brand-accent-soft px-3 py-1.5 text-caption font-semibold text-brand-accent">
                  {th('eyebrow')}
                </p>
                <h1 className="font-display-xl-mobile text-[42px] font-bold leading-[1.12] tracking-tight text-brand-accent sm:text-[48px] lg:text-[56px]">
                  {th('title')}
                </h1>
                <p className="mt-5 max-w-xl text-body-lead text-brand-ink-muted">{th('body')}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    className="inline-flex min-h-control-lg items-center justify-center rounded-md bg-brand-accent px-5 py-3 text-label-semibold text-white hover:bg-brand-accent-hover"
                    href={primaryHref}
                  >
                    {primaryLabel}
                  </Link>
                  <a
                    className="inline-flex min-h-control-lg items-center justify-center rounded-md border border-brand-line-strong bg-brand-surface px-5 py-3 text-label-semibold text-brand-accent hover:bg-brand-accent-soft"
                    href="#contoh-hasil"
                  >
                    {th('secondaryCta')}
                  </a>
                  <a
                    href="#demo-ujian"
                    className="inline-flex min-h-control-lg items-center px-2 text-body-sm font-semibold text-brand-accent underline underline-offset-4"
                  >
                    {th('demoCta')}
                  </a>
                </div>
                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-caption font-medium text-brand-sage">
                  {(['0', '1', '2'] as const).map((key) => (
                    <span key={key} className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        check_circle
                      </span>
                      {th(`heroProof.${key}`)}
                    </span>
                  ))}
                </div>
              </div>
              {preview}
            </div>
          </section>
        )}
        {!hasBlock('product_proof') && (
          <LandingFeatures
            eyebrow={th('showcase.eyebrow')}
            title={th('showcase.title')}
            body={th('showcase.body')}
            items={(['0', '1', '2', '3', '4'] as const).map((key) => ({
              title: th(`showcase.items.${key}.title`),
              body: th(`showcase.items.${key}.body`),
              detail: th(`showcase.items.${key}.detail`),
            }))}
          />
        )}
        {contentBlocks.length > 0 && <BlockRenderer blocks={contentBlocks} />}
        {!hasBlock('workflow') && (
          <section className="bg-brand-accent-soft px-margin-mobile py-16 md:px-8">
            <div className="mx-auto max-w-container-max">
              <h2 className="mb-10 text-center font-display-lg text-display-lg text-brand-accent">
                {th('howTitle')}
              </h2>
              <div className="grid gap-5 md:grid-cols-3">
                {STEP_ICONS.map((icon, index) => (
                  <article
                    key={icon}
                    className="rounded-xl border border-brand-line bg-brand-surface-raised p-6"
                  >
                    <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-accent-soft">
                      <span
                        className="material-symbols-outlined text-[28px] text-brand-accent"
                        aria-hidden
                      >
                        {icon}
                      </span>
                    </span>
                    <h3 className="mb-2 text-body-default font-semibold text-brand-ink">
                      {th(`steps.${index}.title`)}
                    </h3>
                    <p className="text-body-sm text-brand-ink-muted">{th(`steps.${index}.body`)}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
        <LandingAssessmentDemo
          copy={{
            eyebrow: th('demo.eyebrow'),
            title: th('demo.title'),
            body: th('demo.body'),
            subject: th('demo.subject'),
            question: th('demo.question'),
            options: (['0', '1', '2', '3'] as const).map((key) => th(`demo.options.${key}`)),
            submit: th('demo.submit'),
            retry: th('demo.retry'),
            correct: th('demo.correct'),
            incorrect: th('demo.incorrect'),
            explanation: th('demo.explanation'),
            disclaimer: th('demo.disclaimer'),
          }}
        />
        {!hasBlock('trust') && (
          <section className="mx-auto max-w-container-max px-margin-mobile py-16 md:px-8">
            <h2 className="mb-4 text-center font-display-lg text-display-lg text-brand-accent">
              {th('whyTitle')}
            </h2>
            <p className="mx-auto mb-10 max-w-2xl text-center text-body-lead text-brand-ink-muted">
              {th('whyBody')}
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              {BENEFIT_KEYS.map((key) => (
                <article
                  key={key}
                  className="rounded-xl border border-brand-line bg-brand-surface-raised p-6"
                >
                  <h3 className="mb-2 text-body-default font-semibold text-brand-ink">
                    {th(`benefits.${key}.title`)}
                  </h3>
                  <p className="text-body-sm text-brand-ink-muted">{th(`benefits.${key}.body`)}</p>
                </article>
              ))}
            </div>
          </section>
        )}
        {!hasBlock('audience') && (
          <section className="mx-auto max-w-container-max px-margin-mobile pb-16 md:px-8">
            <h2 className="mb-7 font-display-lg text-display-lg text-brand-accent">
              {th('audience.title')}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {(['teacher', 'school'] as const).map((key) => (
                <article
                  key={key}
                  className="rounded-2xl border border-brand-line bg-brand-surface-raised p-7"
                >
                  <h3 className="font-h3 text-h3 text-brand-accent">
                    {th(`audience.${key}.title`)}
                  </h3>
                  <p className="mt-3 text-body-default text-brand-ink-muted">
                    {th(`audience.${key}.body`)}
                  </p>
                  <Link
                    href={key === 'teacher' ? primaryHref : '/untuk-sekolah'}
                    className="mt-5 inline-flex min-h-11 items-center font-semibold text-brand-accent underline underline-offset-4"
                  >
                    {key === 'teacher' && session ? primaryLabel : th(`audience.${key}.cta`)}
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}
        <LivePlanCatalog plans={plans} copy={pricingCopy} number={number} />
        {!hasBlock('faq') && (
          <section className="mx-auto max-w-container-max px-margin-mobile py-16 md:px-8 lg:py-24">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
              <div>
                <h2 className="font-display-lg text-display-lg text-brand-accent">
                  {th('faqTitle')}
                </h2>
                <Link
                  href="/faq"
                  className="mt-4 inline-flex min-h-11 items-center font-semibold text-brand-accent underline underline-offset-4"
                >
                  {th('faqMore')}
                </Link>
              </div>
              <div className="grid gap-3">
                {(['0', '1', '2', '3', '4', '5'] as const).map((key) => (
                  <details
                    key={key}
                    className="group rounded-xl border border-brand-line bg-brand-surface-raised px-5 py-4"
                  >
                    <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between gap-3 text-body-default font-semibold text-brand-accent">
                      {tf(`items.${key}.question`)}
                      <span
                        className="material-symbols-outlined shrink-0 transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      >
                        expand_more
                      </span>
                    </summary>
                    <p className="mt-3 text-body-sm leading-relaxed text-brand-ink-muted">
                      {tf(`items.${key}.answer`)}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}
        {finalBlocks.length > 0 ? (
          <BlockRenderer blocks={finalBlocks} />
        ) : (
          <section className="bg-brand-accent px-margin-mobile py-16 text-white md:px-8">
            <div className="mx-auto max-w-container-max text-center">
              <h2 className="mb-4 font-display-lg text-display-lg text-white">
                {th('finalTitle')}
              </h2>
              <p className="mx-auto mb-8 max-w-2xl text-body-lead text-white/80">
                {th('finalBody')}
              </p>
              <Link
                className="inline-flex min-h-control-lg items-center justify-center rounded-md bg-white px-8 py-3 text-label-semibold text-brand-accent hover:bg-brand-accent-soft"
                href={primaryHref}
              >
                {session ? th('finalCtaSession') : th('finalCta')}
              </Link>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
