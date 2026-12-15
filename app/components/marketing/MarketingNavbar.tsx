'use client';

import { isProductPage } from '@/src/lib/marketing/navigation';

import { HambergerMenu, CloseCircle, ProfileCircle, ArrowRight } from 'iconsax-react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { marketingNavigation, type MarketingNavItem } from '@/src/lib/marketing/navigation';
import { getMarketingCta } from '@/src/lib/marketing/ctas';
import ActiveNavIndicator from './ActiveNavIndicator';
import Logo from './Logo';
import styles from '@/app/(marketing)/home.module.css';
import { LocaleSwitcher } from '@/src/i18n/LocaleSwitcher';

function isActive(item: MarketingNavItem, pathname: string): boolean {
  if (item.href === '/') return pathname === '/';
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export default function MarketingNavbar({
  session,
}: {
  session: { displayName: string; homePath: string } | null;
}) {
  const t = useTranslations('marketing.nav');
  const tCta = useTranslations('marketing.cta');
  const pathname = usePathname() ?? '/';
  const productPage = isProductPage(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  // Escape closes the mobile menu and returns focus to the toggle.
  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileOpen(false);
        toggleRef.current?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const loginCta = getMarketingCta('login');
  const tryFreeCta = getMarketingCta('try-free');

  return (
    <header
      aria-label={t('ariaLabel')}
      style={{ position: 'sticky', top: 0, zIndex: 50 }}
      className={productPage ? styles.navbar : 'w-full border-b border-brand-line bg-brand-paper'}
    >
      <div className="mx-auto flex min-h-control-lg max-w-[1240px] w-[calc(100%-32px)] md:w-[88%] items-center justify-between gap-2 py-unit-3 lg:gap-unit-4 lg:py-unit-4">
        {productPage && (
          <a href="#main" className={styles.skip}>
            {t('skip')}
          </a>
        )}
        <Link
          href="/"
          aria-label={t('ariaHome')}
          className="flex shrink-0 items-center gap-1.5 sm:gap-unit-2 text-brand-ink"
          onClick={closeMobile}
        >
          <Logo
            tone={productPage ? 'inverse' : 'default'}
            variant="mark"
            alt=""
            width={30}
            height={30}
            priority
          />
          <span className="font-h3 text-[17px] font-bold tracking-tight text-brand-accent sm:text-[20px]">
            Forma Class
          </span>
        </Link>

        <nav aria-label={t('ariaSections')} className="hidden items-center gap-unit-1 lg:flex">
          {marketingNavigation.map((item) => {
            const active = isActive(item, pathname);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'relative inline-flex h-control-lg items-center rounded-md px-unit-3 text-label-semibold text-brand-accent'
                    : 'relative inline-flex h-control-lg items-center rounded-md px-unit-3 text-label-semibold text-brand-ink hover:text-brand-accent'
                }
              >
                {active ? <ActiveNavIndicator /> : null}
                <span>{t(`items.${item.labelKey}`)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-unit-2">
          <LocaleSwitcher
            compact={productPage}
            className="hidden lg:inline-flex items-center gap-2 text-sm"
          />
          {session ? (
            <Link
              href={session.homePath}
              className="inline-flex h-control-lg items-center gap-unit-2 rounded-md bg-brand-accent px-2 max-sm:text-xs max-[365px]:hidden text-label-semibold text-white hover:bg-brand-accent-hover sm:px-unit-4"
              title={session.displayName}
              onClick={closeMobile}
            >
              <ProfileCircle
                color="currentColor"
                size={18}
                aria-hidden
                className="hidden sm:block"
              />
              {t('openWorkspace')}
            </Link>
          ) : (
            <>
              <Link
                href={loginCta.href}
                className="hidden h-control-lg items-center rounded-md px-unit-2 text-label-semibold sm:inline-flex text-brand-ink hover:text-brand-accent sm:px-unit-3"
                onClick={closeMobile}
              >
                {tCta(loginCta.labelKey)}
              </Link>
              <Link
                href={tryFreeCta.href}
                className="inline-flex h-control-lg items-center rounded-md bg-brand-accent px-unit-3 max-[365px]:px-2 max-[365px]:text-xs text-label-semibold text-white hover:bg-brand-accent-hover sm:px-unit-4"
                onClick={closeMobile}
              >
                {tCta(tryFreeCta.labelKey)}
                {productPage && (
                  <ArrowRight
                    className={styles.diagonal}
                    color="currentColor"
                    size={19}
                    aria-hidden
                  />
                )}
              </Link>
            </>
          )}

          <button
            ref={toggleRef}
            type="button"
            className="inline-flex h-control-lg w-control-lg items-center justify-center rounded-md border border-brand-line text-brand-ink hover:bg-brand-paper focus-visible:outline-2 focus-visible:outline focus-visible:outline-brand-focus focus-visible:outline-offset-2 lg:hidden"
            aria-label={mobileOpen ? t('closeMenu') : t('openMenu')}
            aria-expanded={mobileOpen}
            aria-controls={menuId}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? (
              <CloseCircle color="currentColor" aria-hidden size={21} />
            ) : (
              <HambergerMenu color="currentColor" aria-hidden size={21} />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id={menuId}
          ref={panelRef}
          style={{
            maxHeight: 'calc(100dvh - 5rem)',
            overflowY: 'auto',
            overscrollBehavior: 'contain',
          }}
          className={
            productPage
              ? 'border-t border-brand-line bg-white lg:hidden'
              : 'border-t border-brand-line bg-inherit lg:hidden'
          }
        >
          <nav
            aria-label={t('ariaMobile')}
            className="mx-auto flex max-w-container-max flex-col gap-1 px-margin-mobile py-unit-3"
          >
            {marketingNavigation.map((item) => {
              const active = isActive(item, pathname);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={closeMobile}
                  className={
                    active
                      ? 'inline-flex min-h-[var(--control-lg)] items-center rounded-md bg-brand-accent-soft px-unit-3 text-label-semibold text-brand-accent'
                      : 'inline-flex min-h-[var(--control-lg)] items-center rounded-md px-unit-3 text-label-semibold text-brand-ink hover:bg-brand-paper'
                  }
                >
                  {t(`items.${item.labelKey}`)}
                </Link>
              );
            })}

            <div className="my-unit-2 border-t border-brand-line" />

            <LocaleSwitcher className="inline-flex items-center gap-2 text-sm px-unit-3 py-unit-2 lg:hidden" />

            {session ? (
              <Link
                href={session.homePath}
                onClick={closeMobile}
                className="inline-flex min-h-[var(--control-lg)] items-center justify-center rounded-md bg-brand-accent px-unit-4 text-label-semibold text-white hover:bg-brand-accent-hover"
              >
                {t('openWorkspace')}
              </Link>
            ) : (
              <>
                <Link
                  href={loginCta.href}
                  onClick={closeMobile}
                  className="inline-flex min-h-[var(--control-lg)] items-center rounded-md px-unit-3 text-label-semibold text-brand-ink hover:bg-brand-paper"
                >
                  {tCta(loginCta.labelKey)}
                </Link>
                <Link
                  href={tryFreeCta.href}
                  onClick={closeMobile}
                  className="inline-flex min-h-[var(--control-lg)] items-center justify-center rounded-md bg-brand-accent px-unit-4 text-label-semibold text-white hover:bg-brand-accent-hover"
                >
                  {tCta(tryFreeCta.labelKey)}
                </Link>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
