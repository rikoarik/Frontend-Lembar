'use client';

import { isProductPage } from '@/src/lib/marketing/navigation';

import { usePathname } from 'next/navigation';
import styles from '@/app/(marketing)/home.module.css';
import Logo from './Logo';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

type FooterLink = { key: string; href: string };

const SERVICE_LINKS: readonly FooterLink[] = [
  { key: 'home', href: '/' },
  { key: 'generator', href: '/generator-soal-ai' },
  { key: 'school', href: '/untuk-sekolah' },
  { key: 'pricing', href: '/harga' },
];

const COMPANY_LINKS: readonly FooterLink[] = [
  { key: 'about', href: '/tentang' },
  { key: 'security', href: '/keamanan-data' },
  { key: 'contact', href: '/kontak' },
];

const SUPPORT_LINKS: readonly FooterLink[] = [
  { key: 'help', href: '/bantuan' },
  { key: 'faq', href: '/faq' },
  { key: 'privacy', href: '/privasi' },
  { key: 'terms', href: '/syarat' },
];

const linkClass =
  'inline-flex items-center min-h-control-lg text-sm text-brand-ink-muted hover:text-brand-accent hover:underline underline-offset-4';

function FooterColumn({
  heading,
  links,
  t,
}: {
  heading: string;
  links: readonly FooterLink[];
  t: (key: string) => string;
}) {
  return (
    <div className="md:col-span-2 flex flex-col gap-2">
      <span className="font-semibold text-brand-accent text-sm">{heading}</span>
      <div className="flex flex-col items-start">
        {links.map((link) => (
          <Link key={link.key} className={linkClass} href={link.href}>
            {t(`links.${link.key}`)}
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function MarketingFooter() {
  const t = useTranslations('marketing.footer');
  const productPage = isProductPage(usePathname());

  return (
    <footer
      className={
        productPage
          ? styles.footer
          : 'w-full bg-white border-t border-brand-line pt-12 pb-12 md:pt-16'
      }
    >
      <div className="w-[90%] md:w-[88%] max-w-[1160px] mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-12 gap-y-8 gap-x-4 pb-unit-12 border-b border-border-subtle">
          {/* Brand Column */}
          <div className="col-span-full md:col-span-6 flex flex-col gap-unit-4">
            <div className="flex items-center gap-2">
              <Logo
                tone={productPage ? 'inverse' : 'default'}
                variant="mark"
                alt=""
                width={36}
                height={36}
              />
              <span className="font-h3 text-h3 font-bold tracking-tight text-brand-accent">
                Forma Class
              </span>
            </div>
            <p className="font-caption text-caption font-semibold text-brand-ink-muted">
              A product by Dexotic Software Factory
            </p>

            <p className="text-sm text-brand-ink-muted max-w-[320px] leading-relaxed">
              {t('brandBody')}
            </p>
          </div>

          <FooterColumn heading={t('sections.services')} links={SERVICE_LINKS} t={t} />
          <FooterColumn heading={t('sections.company')} links={COMPANY_LINKS} t={t} />
          <FooterColumn heading={t('sections.support')} links={SUPPORT_LINKS} t={t} />
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-unit-8">
          <p className="font-caption text-caption text-brand-ink-muted text-center sm:text-left">
            {t('copyright')}
          </p>
          <span className="font-caption text-caption text-brand-ink-muted">
            Where knowledge takes shape.
          </span>
        </div>
      </div>
    </footer>
  );
}
