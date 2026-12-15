'use client';

import { useRef, useState } from 'react';
import { ArrowDown2, ArrowLeft, ArrowRight, Edit2, Printer, TickSquare } from 'iconsax-react';
import { useLocale, useTranslations } from 'next-intl';
import styles from './home.module.css';

const sources = ['science', 'math', 'language'] as const;
type Source = (typeof sources)[number];
const answerKeys = {
  science: [0, 1, 2, 3, 0],
  math: [2, 1, 3],
  language: [0, 1, 2],
};
type Format = 'mc' | 'essay';
const pad = (value: number) => String(value).padStart(2, '0');

export function LessonDemo({ title }: { title: string }) {
  const locale = useLocale();
  return <Demo key={locale} title={title} />;
}

function Demo({ title }: { title: string }) {
  const t = useTranslations('marketing.home');
  const [source, setSource] = useState<Source>('science');
  const [format, setFormat] = useState<Format>('mc');
  const [draft, setDraft] = useState({ source, format, index: 0, offset: 0 });
  const [mode, setMode] = useState<'review' | 'edit' | 'preview'>('review');
  const [edits, setEdits] = useState<Record<string, string>>({});
  const pdf = useRef<HTMLSpanElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const preview = mode === 'preview';
  const base = 'samples.' + draft.source;
  const answers = answerKeys[draft.source];
  const questions = answers.map((_, position) => {
    const i = (position + draft.offset) % answers.length;
    const correct = answers[i];
    const path = base + '.items.' + i;
    const id = path + '.' + draft.format;
    const original = t(path + '.question');
    return {
      id,
      original,
      question: edits[id] ?? original,
      correct,
      answer: t(path + '.answer'),
      options: Array.from({ length: draft.source === 'language' ? 3 : 4 }, (_, n) =>
        t(path + '.options.' + n),
      ),
    };
  });
  const current = questions[draft.index];
  const valid = !!current.question.trim();
  const update = (value: string) => setEdits({ ...edits, [current.id]: value });

  function review(index: number) {
    setDraft({ ...draft, index: (index + questions.length) % questions.length });
    setMode('review');
  }

  function generate() {
    const same = source === draft.source && format === draft.format;
    // Rotate the sample set on repeat requests, keeping edits tied to the source question.
    const offset = same ? (draft.offset + draft.index + 1) % questions.length : 0;
    setDraft({ source, format, index: 0, offset });
    setMode('review');
    const page = sheet.current;
    if (!page) return;
    page.focus({ preventScroll: true });
    if (
      !pdf.current ||
      !page.animate ||
      !window.matchMedia ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      page.scrollIntoView?.({ block: 'nearest' });
      return;
    }
    const start = pdf.current.getBoundingClientRect();
    const end = page.getBoundingClientRect();
    const travel = 'cubic-bezier(.22,1,.36,1)';
    if (start.top > 0 && end.top < window.innerHeight - 110 && end.left > start.right) {
      const dx = end.left - start.left + 35;
      const dy = end.top - start.top + 30;
      pdf.current.animate(
        [
          { transform: 'none' },
          {
            transform:
              'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 48) + 'px) rotate(-12deg) scale(1.35)',
            offset: 0.46,
          },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.6)', opacity: 0 },
        ],
        { duration: 480, easing: 'ease-in-out' },
      );
    } else {
      page.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    page.animate(
      [
        { transform: 'translateY(10px) rotate(1.5deg)', opacity: 0.58 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 520, easing: travel },
    );
  }

  return (
    <section className={styles.studio} id="contoh-hasil" aria-labelledby="demo-heading">
      <div className={styles.wrap}>
        <h2 data-reveal id="demo-heading">
          {title}
        </h2>
        <div className={styles.workspace}>
          <div className={styles.topics}>
            <label htmlFor="sample-file">{t('demo.choose')}</label>
            <div className={styles.fields}>
              {(['file', 'grade', 'subject'] as const).map((field) => (
                <div key={field} className={styles.field}>
                  {field === 'file' && (
                    <span ref={pdf} aria-hidden>
                      PDF
                    </span>
                  )}
                  <select
                    id={'sample-' + field}
                    aria-label={t('demo.' + (field === 'file' ? 'choose' : field))}
                    value={source}
                    onChange={(e) => setSource(e.target.value as Source)}
                  >
                    {sources.map((key) => (
                      <option key={key} value={key}>
                        {t('samples.' + key + '.' + field)}
                      </option>
                    ))}
                  </select>
                  <ArrowDown2 size={17} color="currentColor" aria-hidden />
                </div>
              ))}
            </div>
            <fieldset>
              <legend>{t('demo.kind')}</legend>
              <div className={styles.toggle}>
                {(['mc', 'essay'] as const).map((kind) => (
                  <label key={kind}>
                    <input
                      className="sr-only"
                      type="radio"
                      name="demo-format"
                      checked={format === kind}
                      onChange={() => setFormat(kind)}
                    />
                    {t('demo.' + kind)}
                  </label>
                ))}
              </div>
            </fieldset>
            <button className={styles.generate} type="button" disabled={!valid} onClick={generate}>
              {t('demo.make')} <ArrowRight color="currentColor" size={22} aria-hidden />
            </button>
          </div>
          <div
            className={styles.sheet}
            data-reveal="paper"
            data-sample-worksheet={preview || undefined}
            tabIndex={-1}
            ref={sheet}
            role="group"
            aria-labelledby="demo-mode"
          >
            <div className={styles.sheetHead}>
              <strong id="demo-mode">
                {preview ? t(base + '.subject') + ' · ' + t(base + '.grade') : t('demo.teacher')}
              </strong>
              {!preview && (
                <>
                  <span aria-live="polite">
                    <span className="sr-only">{t(base + '.file')} </span>
                    {pad(draft.index + 1)} / {pad(questions.length)}
                  </span>
                  {[-1, 1].map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      disabled={!valid}
                      aria-label={t(dir < 0 ? 'demo.prev' : 'demo.next')}
                      onClick={() => review(draft.index + dir)}
                    >
                      {dir < 0 ? (
                        <ArrowLeft size={20} color="currentColor" aria-hidden />
                      ) : (
                        <ArrowRight size={20} color="currentColor" aria-hidden />
                      )}
                    </button>
                  ))}
                </>
              )}
            </div>
            {preview && <p className={styles.name}>{t('demo.name')}</p>}
            {(preview ? questions : [current]).map((item, position) => (
              <div className={styles.item} key={item.id}>
                {mode === 'edit' ? (
                  <label className={styles.edit}>
                    <span className="sr-only">{t('demo.edit')}</span>
                    <textarea
                      autoFocus
                      maxLength={220}
                      value={item.question}
                      rows={2}
                      aria-invalid={!valid}
                      onChange={(event) => update(event.target.value)}
                    />
                    {!valid && <span role="alert">{t('demo.required')}</span>}
                  </label>
                ) : (
                  <p className={styles.question}>
                    {preview && position + 1 + '. '}
                    {item.question}
                  </p>
                )}
                {draft.format === 'mc' ? (
                  <ol>
                    {item.options.map((option, i) => {
                      const correct = !preview && i === item.correct;
                      return (
                        <li key={i} className={correct ? styles.correct : undefined}>
                          {String.fromCharCode(65 + i)}.  {option}
                          {correct && (
                            <>
                              <span className="sr-only">{t('demo.key')}</span>
                              <TickSquare color="currentColor" size={19} aria-hidden />
                            </>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                ) : preview ? (
                  <div className={styles.blank} />
                ) : (
                  <p className={styles.solution}>
                    <strong>{t('demo.key')}</strong>
                    {item.answer}
                  </p>
                )}
              </div>
            ))}
            <div className={styles.sheetFoot}>
              {preview ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('review');
                      sheet.current?.focus();
                    }}
                  >
                    <ArrowLeft color="currentColor" size={19} aria-hidden />
                    {t('demo.back')}
                  </button>
                  <button type="button" onClick={() => window.print()}>
                    <Printer color="currentColor" size={20} aria-hidden />
                    {t('demo.printAction')}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={!valid}
                    onClick={() => setMode(mode === 'edit' ? 'review' : 'edit')}
                  >
                    <Edit2 color="currentColor" size={18} aria-hidden />
                    {t(mode === 'edit' ? 'demo.done' : 'demo.editButton')}
                  </button>
                  {mode === 'edit' && (
                    <button
                      type="button"
                      disabled={current.question === current.original}
                      onClick={() => update(current.original)}
                    >
                      {t('demo.reset')}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!valid}
                    onClick={() => {
                      setMode('preview');
                      sheet.current?.focus();
                    }}
                  >
                    <Printer color="currentColor" size={20} aria-hidden />
                    {t('demo.print')}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
        <p className={styles.note}>{t('demo.note')}</p>
      </div>
    </section>
  );
}
