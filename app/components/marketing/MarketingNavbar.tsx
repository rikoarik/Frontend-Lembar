'use client';
import {
  ArrowDown2,
  Magicpen,
  DocumentText,
  Edit2,
  Printer,
  Monitor,
  ArchiveBook,
  Chart,
  Teacher,
  Buildings,
  People,
  Book1,
  MessageQuestion,
  MessageText,
  Call,
  ArrowRight,
  HambergerMenu,
  CloseCircle,
} from 'iconsax-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { LocaleSwitcher } from '@/src/i18n/LocaleSwitcher';
import { menu, pages } from '@/src/lib/marketing/menu';
import Logo from './Logo';

const icons: Record<string, typeof Magicpen> = {
  generator: Magicpen,
  pdf: DocumentText,
  review: Edit2,
  print: Printer,
  exam: Monitor,
  bank: ArchiveBook,
  report: Chart,
  teacher: Teacher,
  school: Buildings,
  bimbel: People,
  blog: Book1,
  help: MessageText,
  faq: MessageQuestion,
  contact: Call,
};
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
  const [group, expand] = useState('');
  const root = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  function close() {
    set('');
    expand('');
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
  const links = (group: 'products' | 'solutions' | 'resources') =>
    Object.entries(menu[group]).map(([key, href]) => {
      const Icon = icons[key];
      return (
        <Link
          key={key}
          href={href}
          aria-current={path === href ? 'page' : undefined}
          onClick={close}
        >
          {Icon && (
            <span className="fc-item-icon">
              <Icon size={19} color="currentColor" aria-hidden />
            </span>
          )}
          {t(key)}
          <ArrowRight className="fc-item-arrow" size={16} color="currentColor" aria-hidden />
        </Link>
      );
    });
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
              <div
                key={k}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node) && open === k) set('');
                }}
                onKeyDown={(e) => {
                  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
                  e.preventDefault();
                  const items = Array.from(e.currentTarget.querySelectorAll('a'));
                  const index = items.indexOf(e.target as HTMLAnchorElement);
                  const next =
                    e.key === 'Home'
                      ? 0
                      : e.key === 'End'
                        ? items.length - 1
                        : e.key === 'ArrowDown'
                          ? (index + 1) % items.length
                          : index <= 0
                            ? items.length - 1
                            : index - 1;
                  set(k);
                  requestAnimationFrame(() => items[next]?.focus());
                }}
              >
                <button
                  aria-controls={'fc-' + k}
                  aria-expanded={open === k}
                  onClick={() => set(open === k ? '' : k)}
                >
                  {t(k)}{' '}
                  <svg
                    className="fc-chevron"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m3.5 6 4.5 4.5L12.5 6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <div id={'fc-' + k} className="fc-pop" inert={open !== k} aria-hidden={open !== k}>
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
            onClick={() => (mobile ? close() : show(true))}
          >
            {mobile ? (
              <CloseCircle color="currentColor" size={26} />
            ) : (
              <HambergerMenu color="currentColor" size={24} />
            )}
          </button>
        </div>
      </div>
      <nav
        inert={!mobile}
        aria-hidden={!mobile}
        className="fc-mobile"
        id="fc-mobile"
        aria-label={nav('ariaMobile')}
      >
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
            <button
              className="fc-group"
              aria-controls={'fc-mobile-' + k}
              aria-expanded={group === k}
              onClick={() => expand(group === k ? '' : k)}
            >
              {t(k)}
              <ArrowDown2 size={18} color="currentColor" aria-hidden />
            </button>
            <div
              className="fc-fold"
              id={'fc-mobile-' + k}
              inert={group !== k}
              aria-hidden={group !== k}
            >
              <div>{links(k)}</div>
            </div>
          </div>
        ))}
        {primary}
      </nav>
    </header>
  );
}
