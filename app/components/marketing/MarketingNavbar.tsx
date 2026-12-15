'use client';
import { ArrowDown2, ArrowRight, HambergerMenu, CloseCircle } from 'iconsax-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { LocaleSwitcher } from '@/src/i18n/LocaleSwitcher';
import { menu, pages } from '@/src/lib/marketing/menu';
import Logo from './Logo';

export default function MarketingNavbar({
  session,
}: {
  session: { displayName: string; homePath: string } | null;
}) {
  const t = useTranslations('marketing.site'),
    nav = useTranslations('marketing.nav'),
    cta = useTranslations('marketing.cta');
  const [open, set] = useState(''),
    [mobile, show] = useState(false);
  const root = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  function close() {
    set('');
    show(false);
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (open) {
          root.current
            ?.querySelector<HTMLButtonElement>('[aria-controls="fc-' + open + '"]')
            ?.focus();
          set('');
        } else if (mobile) {
          toggle.current?.focus();
          close();
        }
      }
    };
    const outside = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('[data-dropdown-popup]')) return;
      if (!root.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open, mobile]);
  const links = (group: keyof typeof menu) =>
    Object.entries(menu[group]).map(([key, href]) => (
      <Link key={key} href={href} aria-current={path === href ? 'page' : undefined} onClick={close}>
        {t(key)}
      </Link>
    ));
  const primary = (
    <Link href={session?.homePath ?? '/daftar'} onClick={close} className="fc-btn">
      {session ? nav('openWorkspace') : t('start')}{' '}
      <ArrowRight color="currentColor" size={18} aria-hidden />
    </Link>
  );
  const login = !session && (
    <Link href="/masuk" onClick={close}>
      {cta('login')}
    </Link>
  );
  return (
    <header className="fc-top" ref={root} aria-label={nav('ariaLabel')}>
      <a className="sr-only focus:not-sr-only" href="#main">
        {nav('skip')}
      </a>
      <div className="fc-wrap fc-topbar">
        <Link
          href="/"
          aria-current={path === '/' ? 'page' : undefined}
          onClick={close}
          aria-label={nav('ariaHome')}
          className="fc-logo"
        >
          <Logo variant="mark" width={34} height={34} alt="" priority />
          Forma Class
        </Link>
        <nav className="fc-desktop" aria-label={nav('ariaSections')}>
          {(['products', 'solutions', 'examples', 'pricing', 'resources'] as const).map((k) =>
            k === 'pricing' || k === 'examples' ? (
              <Link
                key={k}
                onClick={close}
                href={pages[k]}
                aria-current={path === pages[k] ? 'page' : undefined}
              >
                {t(k)}
              </Link>
            ) : (
              <div key={k}>
                <button
                  aria-controls={'fc-' + k}
                  aria-expanded={open === k}
                  onClick={() => set(open === k ? '' : k)}
                >
                  {t(k)} <ArrowDown2 color="currentColor" size={14} aria-hidden />
                </button>
                <div id={'fc-' + k} className="fc-pop" hidden={open !== k}>
                  {links(k)}
                </div>
              </div>
            ),
          )}
        </nav>
        <div className="fc-tools" onFocus={() => set('')}>
          <LocaleSwitcher compact onPick={close} className="fc-lang" />
          {login}
          {primary}
          <button
            ref={toggle}
            className="fc-toggle"
            aria-label={mobile ? nav('closeMenu') : nav('openMenu')}
            aria-expanded={mobile}
            aria-controls="fc-mobile"
            onClick={() => show(!mobile)}
          >
            {mobile ? (
              <CloseCircle color="currentColor" size={26} />
            ) : (
              <HambergerMenu color="currentColor" size={24} />
            )}
          </button>
        </div>
      </div>
      {mobile && (
        <nav className="fc-mobile" id="fc-mobile" aria-label={nav('ariaMobile')}>
          <div>
            {login}
            <LocaleSwitcher compact onPick={close} className="fc-lang" />
          </div>
          <Link onClick={close} href="/contoh-soal">
            {t('examples')}
          </Link>
          <Link onClick={close} href="/harga">
            {t('pricing')}
          </Link>
          {(['products', 'solutions', 'resources'] as const).map((k) => (
            <div key={k}>
              <strong>{t(k)}</strong>
              {links(k)}
            </div>
          ))}
          {primary}
        </nav>
      )}
    </header>
  );
}
