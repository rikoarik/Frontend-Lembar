'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Book1 } from 'iconsax-react';
import styles from '../sections.module.css';

// Illustrative counts, never read from a school's private workspace.
const counts = [
  [32, 24, 18, 12],
  [22, 30, 12, 26],
  [24, 16, 34, 20],
];
const maximum = Math.max(...counts.flat());
export default function QuestionBank() {
  const [selected, setSelected] = useState(0);
  const t = useTranslations('marketing.school');
  const values = counts[selected];
  return (
    <div data-reveal="paper" className={styles.bank}>
      <div className={styles.bankTop}>
        <Book1 color="currentColor" size={21} aria-hidden />
        {t('demo')}
      </div>
      <div role="group" aria-label={t('grades')} className={styles.segments}>
        {counts.map((_, index) => (
          <button
            type="button"
            key={index}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {t('grade', { grade: index + 4 })}
          </button>
        ))}
      </div>
      <p aria-live="polite" className={styles.total}>
        {t('count', { count: values.reduce((sum, n) => sum + n, 0) })}
      </p>
      <ul aria-label={t('progress')}>
        {values.map((n, i) => (
          <li key={i}>
            <span>{t('subjects.' + i)}</span>
            <div className={styles.track}>
              <div style={{ transform: 'scaleX(' + n / maximum + ')' }} />
            </div>
            <strong>{n}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
