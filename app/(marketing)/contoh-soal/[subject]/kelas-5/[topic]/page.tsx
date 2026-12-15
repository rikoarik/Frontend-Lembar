import { publicMetadata } from '@/src/lib/marketing/marketingMetadata';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { exampleTopics } from '@/src/lib/marketing/menu';
import { SampleDownload } from '../../../../LessonExample';

type Props = { params: Promise<{ subject: string; topic: string }> };
async function lesson({ params }: Props) {
  const { subject, topic } = await params;
  const path = '/contoh-soal/' + subject + '/kelas-5/' + topic;
  const index = exampleTopics.findIndex((item) => item.path === path);
  const item = exampleTopics[index];
  if (!item) notFound();
  const t = await getTranslations('marketing.site');
  const title = [t('examples'), t(item.subject), t('grade')].join(' ') + ' · ' + t('topic' + index);
  const body = index === 1 ? t('lesson') : t('text' + index);
  return { index, t, title, body, path };
}
export async function generateMetadata(props: Props) {
  const { title, body, path } = await lesson(props);
  return publicMetadata({ title: title + ' · Forma Class', description: body, canonical: path });
}
export default async function TopicPage(props: Props) {
  const { index, t, title, body } = await lesson(props);
  const why = index === 1 ? t('why') : t('why' + index);
  return (
    <article className="fc-sub">
      <div className="fc-wrap">
        <Link href="/contoh-soal" className="fc-link">
          ← {t('examples')}
        </Link>
        <div className="fc-subtitle">
          <h1 className="fc-title">{title}</h1>
        </div>
        <div className="fc-columns">
          <div>
            <h2>{t('source')}</h2>
            <p className="fc-lead">{body}</p>
            {index === 0 ? (
              <div role="img" aria-label={t('diagram')} className="fc-fraction">
                {Array.from({ length: 8 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
            ) : index === 1 ? (
              <Image
                src="/forma/life.svg"
                alt={t('illustration')}
                width={610}
                height={195}
                unoptimized
              />
            ) : null}
            <SampleDownload />
            <p>
              <small>{t('againNote')}</small>
            </p>
          </div>
          <div className="fc-document">
            <h3>{t('short')}</h3>
            <p>1. {t('short' + index)}</p>
            <div className="fc-line" />
            <p>2. {index === 1 ? t('explain') : t('essay' + index)}</p>
            <div className="fc-line" />
            <div className="fc-info">
              <details>
                <summary>{t('keyTitle')}</summary>
                <p>{index === 0 ? '⅜' : index === 1 ? t('1') : t('a1')}</p>
                <p>{why}</p>
              </details>
            </div>
            <Link className="fc-btn" href="/daftar">
              {t('try')} →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
