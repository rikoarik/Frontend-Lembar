'use client';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { menu } from '@/src/lib/marketing/menu';
import Logo from './Logo';
export default function MarketingFooter() {
  const t = useTranslations('marketing.site'),
    f = useTranslations('marketing.footer');
  return (
    <footer className="fc-foot">
      <div className="fc-wrap">
        <div>
          <Link href="/" className="fc-logo">
            <Logo variant="mark" alt="" />
            Forma Class
          </Link>
          <p>{f('brandBody')}</p>
          <Link href="/contoh-soal">{t('examples')} ↗</Link>
        </div>
        {Object.entries(menu).map(([k, group]) => (
          <div key={k}>
            <strong>{t(k)}</strong>
            {Object.entries(group).map(([name, url]) => (
              <Link key={name} href={url}>
                {t(name)}
              </Link>
            ))}
            {k === 'solutions' && <Link href="/harga">{t('pricing')}</Link>}
          </div>
        ))}
      </div>
    </footer>
  );
}
