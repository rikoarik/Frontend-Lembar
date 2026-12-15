'use client';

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
  'font-caption text-caption text-secondary hover:text-burgundy hover:underline transition-all duration-200';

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
    <div className="md:col-span-2 flex flex-col gap-unit-4">
      <span className="font-label-semibold text-ink text-body-sm uppercase tracking-wider">
        {heading}
      </span>
      <div className="flex flex-col gap-unit-2">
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

  return (
    <footer className="w-full bg-paper border-t border-border-strong pt-unit-16 pb-unit-8 select-none">
      <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-unit-12 gap-x-unit-8 pb-unit-12 border-b border-border-subtle">
          {/* Brand Column */}
          <div className="md:col-span-6 flex flex-col gap-unit-4">
            <div className="flex items-center gap-2">
              <Logo variant="mark" alt="" width={36} height={36} />
              <span className="font-h3 text-h3 font-bold tracking-tight text-brand-accent">
                Forma Class
              </span>
            </div>
            <p className="font-caption text-caption font-semibold text-brand-ink-muted">
              A product by Dexotic Software Factory
            </p>

            <p className="font-caption text-caption text-secondary max-w-[300px] leading-relaxed">
              {t('brandBody')}
            </p>
          </div>

          <FooterColumn heading={t('sections.services')} links={SERVICE_LINKS} t={t} />
          <FooterColumn heading={t('sections.company')} links={COMPANY_LINKS} t={t} />
          <FooterColumn heading={t('sections.support')} links={SUPPORT_LINKS} t={t} />
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-unit-8">
          <p className="font-caption text-caption text-secondary text-center sm:text-left">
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
