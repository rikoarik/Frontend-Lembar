import { Lab } from '../LessonExample';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getTranslations, getLocale } from 'next-intl/server';
import JsonLd from '@/app/components/marketing/JsonLd';

import { publicMetadata, siteUrl as SITE_URL } from '@/src/lib/marketing/marketingMetadata';
const PAGE_URL = `${SITE_URL}/generator-soal-ai`;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('marketing.generator.meta');
  return publicMetadata({
    title: t('title'),
    description: t('description'),
    canonical: '/generator-soal-ai',
    ogDescription: t('ogDescription'),
    twitterDescription: t('twitterDescription'),
  });
}

const STEP_KEYS = ['0', '1', '2', '3'] as const;
const FAQ_KEYS = ['0', '1', '2', '3', '4', '5'] as const;

export default async function GeneratorSoalAiPage() {
  const t = await getTranslations('marketing.generator');

  const inLanguage = await getLocale();
  const steps = STEP_KEYS.map((key) => ({
    title: t(`steps.${key}.title`),
    body: t(`steps.${key}.body`),
  }));

  const faqs = FAQ_KEYS.map((key) => ({
    question: t(`faqs.${key}.question`),
    answer: t(`faqs.${key}.answer`),
  }));

  const schema = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Forma Class',
      url: SITE_URL,
      logo: `${SITE_URL}/forma/mark.svg`,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Forma Class',
      inLanguage,
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#software`,
      name: 'Forma Class',
      applicationCategory: 'EducationalApplication',
      applicationSubCategory: t('schema.softwareSubCategory'),
      operatingSystem: 'Web',
      url: SITE_URL,
      inLanguage,
      description: t('schema.softwareDescription'),
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'WebPage',
      '@id': `${PAGE_URL}#webpage`,
      url: PAGE_URL,
      name: t('schema.webPageName'),
      description: t('schema.webPageDescription'),
      inLanguage,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#software` },
    },
    {
      '@type': 'HowTo',
      '@id': `${PAGE_URL}#howto`,
      name: t('schema.howToName'),
      description: t('schema.howToDescription'),
      step: steps.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.title,
        text: step.body,
        url: `${PAGE_URL}#cara-kerja`,
      })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${PAGE_URL}#faq`,
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    },
  ];

  return (
    <article>
      <JsonLd schema={schema} />
      <section className="fc-wrap fc-section">
        <div className="fc-center">
          <h1 className="fc-title">{t('title')}</h1>
          <p className="fc-lead">{t('lead')}</p>
          <div className="fc-actions">
            <Link className="fc-btn" href="/daftar">
              {t('primaryCta')} <span aria-hidden>→</span>
            </Link>
            <a className="fc-link" href="#cara-kerja">
              {t('secondaryCta')} ↓
            </a>
          </div>
        </div>
        <Lab mode="generator" />
      </section>
      <section className="fc-workshop" id="cara-kerja">
        <div className="fc-wrap fc-section fc-columns">
          <div>
            <h2>{t('howTitle')}</h2>
            <p className="fc-lead">{t('reviewBody')}</p>
            <Link className="fc-link" href="/keamanan-data">
              {t('reviewLink')} <span aria-hidden>→</span>
            </Link>
          </div>
          <ol className="fc-info">
            {steps.map((step, i) => (
              <li key={step.title}>
                <h3>
                  0{i + 1} &nbsp;{step.title}
                </h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="fc-wrap fc-section fc-columns">
        <div>
          <h2>{t('faqTitle')}</h2>
          <div className="fc-actions">
            <Link href="/harga" className="fc-btn">
              {t('outputPricingLink')}
            </Link>
            <Link className="fc-link" href="/untuk-sekolah">
              {t('outputSchoolLink')} →
            </Link>
          </div>
        </div>
        <div className="fc-info">
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </article>
  );
}
