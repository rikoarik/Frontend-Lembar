'use client';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Book1, DocumentText, Key } from 'iconsax-react';
export function Worksheet() {
  const t = useTranslations('marketing.site');
  const [panel, pick] = useState(1);
  return (
    <div className="fc-lesson">
      <div className="fc-desk">
        <div className="fc-folder" aria-hidden="true" />
        <div className="fc-page" aria-live="polite">
          <div className="fc-sheethead">
            <span>
              {t('sheet')} · {t('grade')}
            </span>
            <span>{t('sample')}</span>
          </div>
          <strong>{t('subtitle')}</strong>
          <Image
            src="/forma/life.svg"
            alt={t('illustration')}
            width={610}
            height={195}
            unoptimized
            priority
          />
          <div key={panel} className="fc-flip">
            {panel === 0 ? (
              <p>{t('lesson')}</p>
            ) : (
              <>
                <b>1. &nbsp;{t('prompt')}</b>
                <ol className={panel === 2 ? 'fc-marked' : ''}>
                  {['A', 'B', 'C', 'D'].map((l, i) => (
                    <li key={l}>
                      <span>{l}.</span> {t(String(i))}
                    </li>
                  ))}
                </ol>
                {panel === 1 && (
                  <div className="fc-essay">
                    <b>2. &nbsp;{t('explain')}</b>
                  </div>
                )}
                {panel === 2 && <p>{t('why')}</p>}
              </>
            )}
          </div>
          <div className="fc-rule" aria-hidden />
        </div>
        <svg aria-hidden className="fc-wire" viewBox="0 0 54 120" fill="none">
          <defs>
            <linearGradient id="steel" x2=".95" y2=".45">
              <stop stopColor="#999" />
              <stop offset=".22" stopColor="#f6faf9" />
              <stop offset=".65" stopColor="#aaa" />
              <stop offset=".83" stopColor="#fff" />
              <stop offset="1" stopColor="#9a9d99" />
            </linearGradient>
          </defs>
          <path
            id="wire"
            d="M5 29V26C5 1 44 1 44 26V91C44 112 14 112 14 91V36C14 22 33 22 33 36V82"
            stroke="#747c75"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M5 29V26C5 1 44 1 44 26V91C44 112 14 112 14 91V36C14 22 33 22 33 36V82"
            stroke="url(#steel)"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
        </svg>
        <div className="fc-pencil" aria-hidden>
          <i />
          <span>Forma Class</span>
        </div>
        <svg
          className="fc-spark"
          aria-hidden
          viewBox="0 0 60 66"
          stroke="currentColor"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
        >
          <path d="M38 43L14 18M24 56L4 54M51 31L49 5" />
        </svg>
      </div>
      <div className="fc-tabs" role="group" aria-label={t('stage')}>
        {[Book1, DocumentText, Key].map((Icon, i) => (
          <button key={i} aria-pressed={panel === i} onClick={() => pick(i)}>
            <Icon color="currentColor" size={17} aria-hidden />
            {t(['source', 'quiz', 'key'][i]!)}
          </button>
        ))}
      </div>
    </div>
  );
}
