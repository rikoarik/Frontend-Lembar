'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
export function ChatLink() {
  const t = useTranslations('marketing.site');
  return (
    <button
      className="fc-btn"
      type="button"
      onClick={() => window.dispatchEvent(new Event('forma:help'))}
    >
      {t('chat')} →
    </button>
  );
}
export function Guides() {
  const t = useTranslations('marketing.site');
  const [query, search] = useState('');
  const links = [
    '/generator-soal-ai',
    '/pdf-ke-soal',
    '/review-soal',
    '/cetak-soal',
    '/ujian-online',
    '/lupa-sandi',
  ];
  const items = links
    .map((href, i) => ({ href, title: t('guide' + i), text: t('stepHelp' + i) }))
    .filter((x) => (x.title + ' ' + x.text).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="fc-columns">
      <div>
        <label>
          {t('search')}
          <input type="search" value={query} onChange={(e) => search(e.target.value)} />
        </label>
        <div className="fc-actions">
          <ChatLink />
        </div>
      </div>
      <div className="fc-info">
        {items.length === 0 && <p role="status">{t('empty')}</p>}
        {items.map((x) => (
          <details key={x.href}>
            <summary>{x.title}</summary>
            <p>{x.text}</p>
            <Link className="fc-link" href={x.href}>
              {x.href === '/lupa-sandi' ? t('forgot') : t('read')} →
            </Link>
          </details>
        ))}
      </div>
    </div>
  );
}
