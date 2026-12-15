import { publicMetadata } from '@/src/lib/marketing/marketingMetadata';
import Link from 'next/link';
import { ArrowRight } from 'iconsax-react';
import { getTranslations } from 'next-intl/server';
import { pages, exampleTopics } from '@/src/lib/marketing/menu';
import { getMarketingSession } from '@/src/lib/api/marketingSession';
import { Lab, SampleDownload } from './LessonExample';

const related = {
  pdf: ['review', 'security'],
  review: ['print', 'exam'],
  print: ['review', 'examples'],
  exam: ['report', 'security'],
  report: ['exam', 'bank'],
  bank: ['generator', 'teacher'],
  teacher: ['examples', 'pricing'],
  bimbel: ['bank', 'pricing'],
  examples: ['generator', 'pdf'],
} as const;
type Feature = keyof typeof related;
export async function featureMetadata(mode: Feature) {
  const t = await getTranslations('marketing.site');
  return publicMetadata({
    title: t(mode) + ' — ' + t(mode + 'Title') + ' · Forma Class',
    description: t(mode + 'Lead'),
    canonical: pages[mode],
  });
}
export async function featurePage(mode: Feature) {
  const t = await getTranslations('marketing.site');
  const session = await getMarketingSession();
  const nav = await getTranslations('marketing.nav');
  return (
    <>
      <section className="fc-wrap fc-section">
        <div className="fc-center">
          <div className="fc-kicker">{t(mode)}</div>
          <h1 className="fc-title">{t(mode + 'Title')}</h1>
          <p className="fc-lead">{t(mode + 'Lead')}</p>
          <div className="fc-actions">
            <Link
              className="fc-btn"
              data-tracking="feature-start"
              href={session?.homePath ?? '/daftar'}
            >
              {session ? nav('openWorkspace') : t('try')}{' '}
              <ArrowRight color="currentColor" size={19} aria-hidden />
            </Link>
            {['print', 'examples'].includes(mode) ? (
              <SampleDownload />
            ) : (
              <a className="fc-link" href="#demo">
                {t('inspect')} ↓
              </a>
            )}
          </div>
        </div>
        {mode === 'examples' && (
          <nav className="fc-topics" aria-label={t('topic')}>
            {exampleTopics.map(({ subject, path }, i) => (
              <Link key={path} href={path}>
                <span>{t(subject)}</span>
                <b>{t('topic' + i)} ↗</b>
              </Link>
            ))}
          </nav>
        )}
        <div id="demo">
          <Lab mode={mode} initialTopic={mode === 'pdf' || mode === 'bimbel' ? 2 : 0} />
        </div>
      </section>
      <section className="fc-workshop">
        <div className="fc-wrap fc-section fc-columns">
          <div>
            <h2>{t(mode + 'Tip')}</h2>
            <p className="fc-lead">{t(mode + 'Body')}</p>
          </div>
          <div className="fc-list">
            {related[mode].map((k) => (
              <Link href={pages[k]} key={k}>
                {t(k)}
                <ArrowRight size={20} color="currentColor" aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
