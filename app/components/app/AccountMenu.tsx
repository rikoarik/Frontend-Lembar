'use client';

import { usePresence } from '../ui/usePresence';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

type AccountMenuProps = {
  displayName: string;
  planLabel: string;
  compact?: boolean;
};

export function AccountMenu({ displayName, planLabel, compact = false }: AccountMenuProps) {
  const t = useTranslations('appShell');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const present = usePresence(open);
  const [busy, setBusy] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!wrapperRef.current?.contains(e.relatedTarget as Node)) {
      setOpen(false);
    }
  };

  const logout = async () => {
    setBusy(true);
    try {
      await fetch('/v1/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // still leave the session UI
    } finally {
      router.replace('/masuk');
    }
  };

  return (
    <div
      ref={wrapperRef}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          setOpen(false);
          button.current?.focus();
        }
      }}
      onBlur={handleBlur}
      className="relative w-full"
    >
      <button
        type="button"
        ref={button}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={t('nav.profileMenu', { name: displayName })}
        title={displayName}
        className={[
          'flex w-full items-center gap-2.5 rounded-xl border border-[#d6e1da] bg-white hover:bg-[#eaf5ed]',
          compact ? 'justify-center p-1.5' : 'px-2.5 py-2 text-left',
        ].join(' ')}
      >
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d6eedc] text-[12px] font-semibold text-[#164838]"
        >
          {displayName
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? '')
            .join('') || 'U'}
        </span>
        {!compact && (
          <>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[13px] font-semibold leading-snug text-[#112e24]">
                {displayName}
              </span>
              <span className="truncate text-[11px] text-[#52675a]">{planLabel}</span>
            </span>
            <span
              aria-hidden="true"
              className="material-symbols-outlined ml-auto text-[18px] text-[#536658]"
            >
              {open ? 'expand_more' : 'expand_less'}
            </span>
          </>
        )}
      </button>
      {present ? (
        <div
          data-account-popup=""
          inert={!open}
          aria-hidden={!open}
          className={[
            'absolute bottom-full z-[var(--z-popover,50)] mb-2 max-h-[65dvh] overflow-auto rounded-xl border border-[#d6e1da] bg-white shadow-[0_12px_40px_rgba(23,23,23,0.12)]',
            compact ? 'left-0 w-56' : 'left-0 right-0',
          ].join(' ')}
        >
          <div className="border-b border-[#eee6da] px-3 py-3">
            <div className="truncate text-[13px] font-semibold text-[#112e24]">{displayName}</div>
            <div className="truncate text-[12px] text-[#52675a]">{planLabel}</div>
          </div>
          <div className="flex flex-col p-1.5 text-[13px]">
            <Link
              href="/app/pengaturan/profil"
              onClick={() => setOpen(false)}
              className="rounded-lg px-2.5 py-2 text-[#112e24] hover:bg-[#eaf5ed]"
            >
              {t('account.profile')}
            </Link>
            <Link
              href="/app/pengaturan/workspace"
              onClick={() => setOpen(false)}
              className="rounded-lg px-2.5 py-2 text-[#112e24] hover:bg-[#eaf5ed]"
            >
              {t('workspaceSwitcher.label')}
            </Link>
            <Link
              href="/app/pengaturan/langganan"
              onClick={() => setOpen(false)}
              className="rounded-lg px-2.5 py-2 text-[#112e24] hover:bg-[#eaf5ed]"
            >
              {t('account.planAndQuota')}
            </Link>
            <Link
              href="/app/bantuan"
              onClick={() => setOpen(false)}
              className="rounded-lg px-2.5 py-2 text-[#112e24] hover:bg-[#eaf5ed]"
            >
              {t('account.help')}
            </Link>
            <button
              type="button"
              disabled={busy}
              onClick={() => void logout()}
              className="rounded-lg px-2.5 py-2 text-left text-[#9f1d2d] hover:bg-[#fae5e8] disabled:opacity-60"
            >
              {busy ? t('account.loggingOut') : t('account.logout')}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
