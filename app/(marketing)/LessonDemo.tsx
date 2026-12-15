'use client';

import { useRef, useState } from 'react';
import { Eye, Printer, Refresh2, TickCircle, Edit2 } from 'iconsax-react';
import { useLocale, useTranslations } from 'next-intl';
import styles from './home.module.css';

const subjects = {
  preview: { answer: 1, options: [0, 1, 2, 3] },
  math: { answer: 2, options: [0, 1, 2, 3] },
  language: { answer: 0, options: [0, 1, 2] },
};
type Subject = keyof typeof subjects;

export function LessonDemo({ title }: { title: string }) {
  const locale = useLocale();
  return <Demo key={locale} title={title} />;
}

function Demo({ title }: { title: string }) {
  const t = useTranslations('marketing.home');
  const [subject, setSubject] = useState<Subject>('preview');
  const [preview, setPreview] = useState(false);
  const [edits, setEdits] = useState<Partial<Record<Subject, string>>>({});
  const original = t(`${subject}.question`);
  const question = edits[subject] ?? original;
  const valid = !!question.trim();
  const sheet = useRef<HTMLDivElement>(null);
  const update = (value: string) => setEdits({ ...edits, [subject]: value });

  function togglePreview() {
    setPreview(!preview);
    sheet.current?.focus();
  }

  return (
    <section className={styles.studio} id="contoh-hasil" aria-labelledby="demo-heading">
      <div className={styles.wrap}>
        <div className={styles.topics}>
          <h2 id="demo-heading">{title}</h2>
          <p>{t('demo.intro')}</p>
          <fieldset>
            <legend className="sr-only">{t('demo.choose')}</legend>
            {Object.keys(subjects).map((key) => (
              <label key={key}>
                <input
                  type="radio"
                  name="demo-subject"
                  checked={subject === key}
                  onChange={() => {
                    setSubject(key as Subject);
                    setPreview(false);
                  }}
                />
                {t(`${key}.source`)}
              </label>
            ))}
          </fieldset>
          <small>{t('preview.caption')}</small>
        </div>
        <div className={styles.desk}>
          <div
            className={styles.sheet}
            data-sample-worksheet={preview || undefined}
            tabIndex={-1}
            ref={sheet}
            role="group"
            aria-labelledby="demo-mode"
          >
            <div className={styles.sheetHead}>
              <strong id="demo-mode" aria-live="polite">
                {t(preview ? 'demo.student' : 'demo.teacher')} · {t(`${subject}.source`)}
              </strong>
              {!preview && (
                <button
                  type="button"
                  disabled={question === original}
                  onClick={() => update(original)}
                >
                  <Refresh2 color="currentColor" size={16} aria-hidden />
                  {t('demo.reset')}
                </button>
              )}
            </div>
            <div className={styles.sheetBody} key={subject}>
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
                    rows={3}
                    aria-invalid={!valid}
                    onChange={(event) => update(event.target.value)}
                  />
                  {!valid && <span role="alert">{t('demo.required')}</span>}
                </label>
              )}
              <ol>
                {subjects[subject].options.map((i) => (
                  <li key={i}>
                    {t(`${subject}.options.${i}`)}
                    {!preview && i === subjects[subject].answer && (
                      <strong>
                        <TickCircle color="currentColor" size={16} aria-hidden />
                        {t('demo.key')}
                      </strong>
                    )}
                  </li>
                ))}
              </ol>
            </div>
            <div className={styles.sheetFoot}>
              <button
                type="button"
                className={preview ? styles.back : styles.primary}
                disabled={!valid}
                onClick={togglePreview}
              >
                {preview ? (
                  <Edit2 color="currentColor" size={17} aria-hidden />
                ) : (
                  <Eye color="currentColor" size={19} aria-hidden />
                )}
                {t(preview ? 'demo.back' : 'demo.print')}
              </button>
              {preview && (
                <button type="button" className={styles.primary} onClick={() => window.print()}>
                  <Printer color="currentColor" size={18} aria-hidden />
                  {t('demo.printAction')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
