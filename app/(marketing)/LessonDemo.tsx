'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Logo from '@/app/components/marketing/Logo';
import styles from './home.module.css';

const subjects = ['preview', 'math', 'language'] as const;
type Subject = (typeof subjects)[number];

export function LessonDemo({ title }: { title: string }) {
  const locale = useLocale();
  return <Demo key={locale} title={title} />;
}

function Demo({ title }: { title: string }) {
  const t = useTranslations('marketing.home');
  const [subject, setSubject] = useState<Subject>('preview');
  const [step, setStep] = useState(0);
  const [edits, setEdits] = useState<Partial<Record<Subject, string>>>({});
  const question = edits[subject] ?? t(`${subject}.question`);
  const preview = step === 2;
  const valid = !!question.trim();
  const answer = { preview: 1, math: 2, language: 0 }[subject];

  return (
    <section className={styles.studio} id="contoh-hasil" aria-labelledby="demo-heading">
      <div className={styles.wrap}>
        <div>
          <p className={styles.kicker}>{t('demo.label')}</p>
          <h2 id="demo-heading">{title}</h2>
          <div className={styles.steps}>
            {[0, 1, 2].map((index) => (
              <button
                key={index}
                type="button"
                aria-pressed={step === index}
                disabled={index === 2 && !valid}
                onClick={() => setStep(index)}
                aria-controls="demo-sheet"
              >
                <span aria-hidden>0{index + 1}</span>
                <span>
                  {t(`steps.${index}.title`)}
                  {step === index && <small>{t(`steps.${index}.body`)}</small>}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className={styles.stack} id="demo-sheet">
          <div className={styles.sheet} data-preview={preview}>
            <div className={styles.sheetHead}>
              <Logo alt="" width={26} height={26} />
              <span aria-live="polite">
                {t(preview ? 'demo.print' : step === 1 ? 'preview.draft' : 'preview.sourceLabel')}
              </span>
              <span>{t('demo.sample')}</span>
            </div>
            <div className={styles.sheetBody} key={step}>
              {step === 0 ? (
                <fieldset>
                  <legend>{t('demo.choose')}</legend>
                  {subjects.map((key) => (
                    <label key={key}>
                      <input
                        type="radio"
                        name="demo-subject"
                        checked={subject === key}
                        onChange={() => setSubject(key)}
                      />
                      {t(`${key}.source`)}
                    </label>
                  ))}
                </fieldset>
              ) : (
                <>
                  <p className={styles.subject}>{t(`${subject}.source`)}</p>
                  {preview ? (
                    <>
                      <p className={styles.name}>{t('demo.name')}</p>
                      <p className={styles.question}>1. {question}</p>
                    </>
                  ) : (
                    <label className={styles.edit}>
                      {t('demo.edit')}
                      <textarea
                        maxLength={220}
                        value={question}
                        rows={2}
                        aria-invalid={!valid}
                        onChange={(event) => setEdits({ ...edits, [subject]: event.target.value })}
                      />
                      {!valid && <span role="alert">{t('demo.required')}</span>}
                    </label>
                  )}
                  <ol>
                    {(subject === 'language' ? [0, 1, 2] : [0, 1, 2, 3]).map((i) => (
                      <li key={i}>
                        {t(`${subject}.options.${i}`)}
                        {!preview && i === answer && <strong>✓ {t('demo.key')}</strong>}
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
            <div className={styles.sheetFoot}>
              {step > 0 && (
                <button type="button" onClick={() => setStep(step - 1)}>
                  {t('demo.back')}
                </button>
              )}
              <button
                type="button"
                className={styles.primary}
                disabled={step === 1 && !valid}
                onClick={() => setStep((step + 1) % 3)}
              >
                {t(`demo.next.${step}`)} <span aria-hidden>{preview ? '↺' : '→'}</span>
              </button>
            </div>
          </div>
          <p className={styles.note}>{t('preview.caption')}</p>
        </div>
      </div>
    </section>
  );
}
