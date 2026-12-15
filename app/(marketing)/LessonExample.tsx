'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { ArrowRight, DocumentDownload, Edit2, Printer } from 'iconsax-react';

const subjects = ['math', 'science', 'language'] as const;
const formats = ['choice', 'short', 'essay', 'trueFalse'] as const;
const modes = {
  home: [0, 1, 2, 3],
  teacher: [0, 1, 2, 3],
  bimbel: [0, 1, 2, 3],
  generator: [0, 1, 2, 3],
  pdf: [0, 1, 2, 3],
  review: [1, 2, 3],
  print: [2, 3],
  exam: [4],
  bank: [2, 3],
  examples: [2, 3],
  report: [5],
} as const;
type Mode = keyof typeof modes;
export function LessonExample({ title }: { title: string }) {
  const t = useTranslations('marketing.site');
  return (
    <section className="fc-workshop fc-section" id="contoh-hasil" aria-labelledby="example-title">
      <div className="fc-wrap">
        <div className="fc-center">
          <span className="fc-kicker">{t('flow')}</span>
          <h2 id="example-title">{title}</h2>
          <p className="fc-lead">{t('workflowIntro')}</p>
        </div>
        <Lab mode="home" />
        <div className="fc-actions">
          <Link className="fc-link" href="/contoh-soal">
            {t('browse')} <ArrowRight color="currentColor" size={19} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function SampleDownload() {
  const t = useTranslations('marketing.site'),
    locale = useLocale();
  return (
    <a
      className="fc-link"
      href={'/forma/sample-' + locale + '.pdf'}
      download
      data-tracking="sample-download"
    >
      <DocumentDownload color="currentColor" size={20} aria-hidden />
      {t('download')}
    </a>
  );
}

export function Lab({ mode, initialTopic = 0 }: { mode: Mode; initialTopic?: number }) {
  const t = useTranslations('marketing.site');
  const stages: readonly number[] = modes[mode];
  const [stage, view] = useState(
    mode === 'pdf'
      ? 0
      : mode === 'home' || mode === 'teacher' || mode === 'bimbel'
        ? 1
        : stages[0]!,
  );
  const [topic, choose] = useState(initialTopic);
  const [format, setFormat] = useState<(typeof formats)[number]>('choice');
  const [answer, pick] = useState<number | null>(null);
  const [editing, edit] = useState(false);
  const [changes, update] = useState<Record<string, string>>({});
  const editable = stages.includes(1);
  const isTest = stage === 4,
    isKey = stage === 3,
    isReview = stage === 1;
  const source = topic === 1 ? t('lesson') : t('text' + topic);
  const options =
    topic === 0 ? ['¼', '⅜', '⅝', '¾'] : [0, 1, 2, 3].map((i) => t((topic === 1 ? '' : 'a') + i));
  const why = topic === 1 ? t('why') : t('why' + topic);
  const revised = topic === 1 ? t('prompt') : t('q' + topic);
  const initial =
    editable && format === 'choice' && mode !== 'generator' ? t('draft' + topic) : revised;
  const key = topic + '-' + format;
  const question =
    changes[key] ??
    (format === 'choice' ? initial : t((format === 'trueFalse' ? 'tf' : format) + topic));
  const solution =
    format === 'trueFalse'
      ? t(topic === 2 ? 'incorrect' : 'correct')
      : format === 'essay'
        ? why
        : options[1];
  const names = ['step0', 'step1', 'step2', 'step3', 'examTab', 'result'];
  const diagram =
    topic === 0 ? (
      <div className="fc-fraction" role="img" aria-label={t('diagram')}>
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    ) : topic === 1 ? (
      <Image alt={t('illustration')} width={610} height={195} src="/forma/life.svg" unoptimized />
    ) : null;
  const handleStage = (i: number) => {
    view(i);
    edit(false);
    pick(null);
  };
  function changeTopic(i: number) {
    choose(i);
    pick(null);
    edit(false);
  }
  return (
    <div className="fc-lab">
      <div className="fc-controls">
        <div className="fc-kicker">{t('simulation')}</div>
        {stage === 5 ? (
          <>
            <h3>{t('result')}</h3>
            <p>{t('resultNote')}</p>
          </>
        ) : (
          <>
            <label>
              {t('subject')}
              <select value={topic} onChange={(e) => changeTopic(Number(e.target.value))}>
                {subjects.map((k, i) => (
                  <option key={k} value={i}>
                    {t(k)} · {t('topic' + i)}
                  </option>
                ))}
              </select>
            </label>
            {!isTest && (
              <label>
                {t('type')}
                <select
                  value={format}
                  onChange={(e) => {
                    setFormat(e.target.value as typeof format);
                    edit(false);
                  }}
                >
                  {formats.map((f) => (
                    <option value={f} key={f}>
                      {t(f)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <p>{t(isTest ? 'onlineDesc' : editable ? 'editNote' : 'filter')}</p>
            {stages.length > 1 && (
              <div role="group" aria-label={t('views')} className="fc-steps">
                {stages.map((n, i) => (
                  <button aria-pressed={stage === n} key={n} onClick={() => handleStage(n)}>
                    <span>0{i + 1}</span>
                    {t(names[n]!)}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <div className="fc-document" aria-live="polite">
        <div className="fc-sheethead">
          <span>{stage === 5 ? t('sampleReport') : t(subjects[topic]!) + ' · ' + t('grade')}</span>
          <span>{t(names[stage]!)}</span>
        </div>
        {stage === 5 ? (
          <>
            <h3>{t('matches')}</h3>
            {[12, 18, 15].map((n, i) => (
              <div className="fc-score" key={n}>
                <span>{t('topic' + i)}</span>
                <b>{n} / 20</b>
                <meter value={n} max={20} />
              </div>
            ))}
            <p>{t('analysis')}</p>
            <Link className="fc-link" href="/review-soal">
              {t('review')} →
            </Link>
          </>
        ) : (
          <>
            <h3>{t('topic' + topic)}</h3>
            {stage === 0 && <small>{t('lessonFile')}</small>}
            {diagram}
            {(stage === 0 || topic === 2) && <p>{source}</p>}
            {stage === 0 ? (
              <button className="fc-btn" onClick={() => handleStage(1)}>
                {t('step1')} →
              </button>
            ) : (
              <>
                {editing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const text = String(
                        new FormData(e.currentTarget).get('question') || '',
                      ).trim();
                      if (text) {
                        update({ ...changes, [key]: text });
                        edit(false);
                      }
                    }}
                  >
                    <label>
                      {t('edit')}
                      <textarea name="question" required maxLength={300} defaultValue={question} />
                    </label>
                    <div className="fc-actions">
                      <button className="fc-btn">{t('save')}</button>
                      <button type="button" onClick={() => edit(false)}>
                        {t('cancel')}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <b>1. {question}</b>
                    {format === 'choice' ? (
                      <ol>
                        {options.map((value, i) => (
                          <li key={i}>
                            {isTest ? (
                              <button
                                className="fc-answer"
                                aria-pressed={answer === i}
                                onClick={() => pick(i)}
                              >
                                {'ABCD'[i]}. {value}
                              </button>
                            ) : (
                              <span className={(isKey || isReview) && i === 1 ? 'fc-correct' : ''}>
                                {'ABCD'[i]}. {value}
                              </span>
                            )}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <div className="fc-line" />
                    )}
                    {answer !== null && (
                      <p>
                        {t(answer === 1 ? 'right' : 'wrong')} {why}
                      </p>
                    )}
                    {(isReview || isKey) && (
                      <p className="fc-solution">
                        <strong>
                          {t('key')} · {solution}
                        </strong>
                        {format !== 'essay' && ' — ' + why}
                      </p>
                    )}
                    {isReview && (
                      <div className="fc-actions">
                        {format === 'choice' && initial !== revised && (
                          <button
                            className="fc-btn"
                            onClick={() =>
                              update({
                                ...changes,
                                [key]: question === revised ? initial : revised,
                              })
                            }
                          >
                            {t(question === revised ? 'undo' : 'revise')}
                          </button>
                        )}
                        <button className="fc-link" onClick={() => edit(true)}>
                          <Edit2 size={17} color="currentColor" aria-hidden />
                          {t('edit')}
                        </button>
                      </div>
                    )}
                    {(stage === 2 || stage === 3) && (
                      <div className="fc-print">
                        <button className="fc-link" onClick={() => window.print()}>
                          <Printer color="currentColor" size={18} aria-hidden />
                          {t('printPage')}
                        </button>
                        <SampleDownload />
                        <small>{t('againNote')}</small>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
