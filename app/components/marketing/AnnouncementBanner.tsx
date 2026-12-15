'use client';

import { isProductPage } from '@/src/lib/marketing/navigation';

import { usePathname } from 'next/navigation';
import { CloseCircle, Notification } from 'iconsax-react';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

type Announcement = {
  fallback?: boolean;
  enabled: boolean;
  label: string;
  message: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  revision: number;
};

const DISMISSED_KEY = 'lembar.announcement.dismissed-revision';

export default function AnnouncementBanner() {
  const t = useTranslations('marketing.announcement');
  // Keep the translator in a ref: the fetch effect below must run exactly once,
  // and translate functions are not guaranteed to be referentially stable.
  // The ref is assigned from an effect (never during render) so React's
  // "no ref writes while rendering" rule holds; it is declared first, so it
  // runs before the fetch effect on mount.
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);
  const [announcement, setAnnouncement] = useState<Announcement>(() => ({
    enabled: true,
    label: t('fallbackLabel'),
    message: t('fallbackMessage'),
    ctaLabel: t('fallbackCtaLabel'),
    ctaHref: '/daftar',
    revision: 1,
  }));
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let active = true;
    const fallback = (): Announcement => ({
      fallback: true,
      enabled: true,
      label: tRef.current('fallbackLabel'),
      message: tRef.current('fallbackMessage'),
      ctaLabel: tRef.current('fallbackCtaLabel'),
      ctaHref: '/daftar',
      revision: 1,
    });
    const apply = (next: Announcement) => {
      if (!active) return;
      setAnnouncement(next);
      const dismissedRevision = window.localStorage.getItem(DISMISSED_KEY);
      setIsVisible(next.enabled && dismissedRevision !== String(next.revision));
    };

    void fetch('/v1/public/announcement')
      .then(async (response) => {
        if (!response.ok) return fallback();
        const payload = (await response.json()) as { data?: Partial<Announcement> };
        const data = payload.data;
        if (
          !data ||
          typeof data.enabled !== 'boolean' ||
          typeof data.label !== 'string' ||
          typeof data.message !== 'string' ||
          typeof data.revision !== 'number'
        ) {
          return fallback();
        }
        return {
          enabled: data.enabled,
          label: data.label,
          message: data.message,
          ctaLabel: typeof data.ctaLabel === 'string' ? data.ctaLabel : null,
          ctaHref: typeof data.ctaHref === 'string' ? data.ctaHref : null,
          revision: data.revision,
        } satisfies Announcement;
      })
      .then(apply)
      .catch(() => apply(fallback()));

    return () => {
      active = false;
    };
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    window.localStorage.setItem(DISMISSED_KEY, String(announcement.revision));
  };

  const pathname = usePathname();
  if (!isVisible || (announcement.fallback && isProductPage(pathname))) return null;

  return (
    <aside
      className="relative flex items-center justify-center bg-brand-accent min-h-control-lg pl-4 pr-12 sm:pl-12 py-2 text-white"
      aria-label={t('ariaLabel')}
    >
      <div className="flex items-center gap-2 text-center text-xs sm:text-[13px] leading-5">
        <Notification
          color="currentColor"
          size={16}
          className="hidden sm:inline shrink-0"
          aria-hidden
        />
        <span>
          <strong>{announcement.label}:</strong> {announcement.message}{' '}
          {announcement.ctaLabel && announcement.ctaHref ? (
            <a
              href={announcement.ctaHref}
              className="whitespace-nowrap font-semibold underline underline-offset-2 hover:opacity-80"
            >
              {announcement.ctaLabel}
            </a>
          ) : null}
        </span>
      </div>
      <button
        type="button"
        onClick={handleClose}
        className="absolute right-1 h-control-lg w-control-lg top-1/2 flex -translate-y-1/2 items-center justify-center rounded-md p-1 hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        aria-label={t('close')}
      >
        <CloseCircle color="currentColor" aria-hidden size={19} />
      </button>
    </aside>
  );
}
