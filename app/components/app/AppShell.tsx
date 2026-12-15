'use client';

import { useEffect, useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { usePresence } from '../ui/usePresence';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './workspace.css';
import styles from './shell.module.css';
import { LocaleSwitcher } from '@/src/i18n/LocaleSwitcher';
import { RoleSwitcher } from '@/src/features/admin/RoleSwitcher';
import { CloseCircle } from 'iconsax-react';
import { LeftRail } from './LeftRail';
import { TopBar } from './TopBar';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { AccountMenu } from './AccountMenu';
import { ImpersonationBanner } from '@/app/components/auth/ImpersonationBanner';
import { useWorkspace } from '@/src/features/workspace/workspaceContext';

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const t = useTranslations('appShell');
  const path = usePathname() || '/app';
  const [, , view, subpage, detail] = path.split('/');
  const settings = [
    ['profil', t('account.profile')],
    ['workspace', t('workspaceSwitcher.label')],
    ['langganan', t('account.planAndQuota')],
  ];
  const { activeWorkspace, workspaces, switchWorkspace, announcement, displayName } =
    useWorkspace();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const drawerPresent = usePresence(mobileNavOpen);
  const [collapsed, setCollapsed] = useState(false);
  const [planLabel, setPlanLabel] = useState(() => t('plan.freeLabel'));

  useEffect(() => {
    let cancelled = false;
    fetch('/v1/me/plan', { credentials: 'include' })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { data?: { catalog?: { displayName?: string }; plan?: string } } | null) => {
        if (cancelled || !payload?.data) return;
        setPlanLabel(
          payload.data.catalog?.displayName ??
            (payload.data.plan === 'free'
              ? t('plan.freeLabel')
              : (payload.data.plan ?? t('plan.freeLabel'))),
        );
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [activeWorkspace.id, t]);

  const drawer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!mobileNavOpen) return;
    const before = document.activeElement as HTMLElement | null;
    const desktop = window.matchMedia('(min-width:768px)');
    function resized() {
      if (desktop.matches) setMobileNavOpen(false);
    }
    drawer.current?.querySelector<HTMLButtonElement>('[data-close]')?.focus();
    desktop.addEventListener('change', resized);
    return () => {
      desktop.removeEventListener('change', resized);
      before?.focus();
    };
  }, [mobileNavOpen]);

  const switcher = (
    <WorkspaceSwitcher
      workspaces={workspaces}
      activeWorkspaceId={activeWorkspace.id}
      onSelect={switchWorkspace}
      compact={collapsed && !mobileNavOpen}
    />
  );

  const accountMenu = (
    <AccountMenu
      displayName={displayName}
      planLabel={planLabel}
      compact={collapsed && !mobileNavOpen}
    />
  );

  return (
    <div
      data-app-shell
      className={styles.shell + ' fixed inset-0 flex min-h-0 flex-col overflow-hidden'}
    >
      <ImpersonationBanner />
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[var(--z-toast)] focus:rounded-md focus:bg-white focus:px-3 focus:py-2"
      >
        {t('skipToContent')}
      </a>
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <TopBar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        workspaceName={activeWorkspace.name}
        onOpenMobileNav={() => setMobileNavOpen(true)}
        onOpenSwitcher={() => setMobileNavOpen(true)}
        displayName={displayName}
      />

      <div className="flex min-h-0 flex-1">
        <div className="hidden h-full shrink-0 md:block">
          <LeftRail
            activeWorkspaceKind={activeWorkspace.kind}
            activeRole={activeWorkspace.activeRole}
            workspaceSwitcher={switcher}
            accountMenu={accountMenu}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
          />
        </div>

        {drawerPresent ? (
          <div
            className="fixed inset-0 z-[var(--z-modal)] md:hidden"
            ref={drawer}
            data-drawer=""
            inert={!mobileNavOpen}
            aria-hidden={!mobileNavOpen}
            role="dialog"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setMobileNavOpen(false);
              if (e.key !== 'Tab') return;
              const nodes = Array.from(
                e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),a[href]'),
              ).filter((el) => el.tabIndex >= 0 && el.getClientRects().length);
              const first = nodes[0],
                last = nodes[nodes.length - 1];
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last?.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first?.focus();
              }
            }}
            aria-modal="true"
            aria-label={t('nav.appDialogLabel')}
          >
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              className="absolute inset-0 bg-[#052a24]/40"
              aria-label={t('nav.closeDialog')}
              onClick={() => setMobileNavOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 w-[min(20rem,90vw)] flex flex-col bg-white shadow-xl">
              <div className="flex flex-wrap items-center gap-2 justify-between p-3 border-b border-brand-line">
                <LocaleSwitcher compact />
                <div className="order-last w-full flex justify-center empty:hidden">
                  <RoleSwitcher />
                </div>
                <button
                  data-close
                  type="button"
                  aria-label={t('nav.closeDialog')}
                  onClick={() => setMobileNavOpen(false)}
                >
                  <CloseCircle size={24} color="currentColor" aria-hidden />
                </button>
              </div>
              <div className="min-h-0 flex-1">
                <LeftRail
                  activeWorkspaceKind={activeWorkspace.kind}
                  activeRole={activeWorkspace.activeRole}
                  onNavigate={() => setMobileNavOpen(false)}
                  workspaceSwitcher={switcher}
                  accountMenu={accountMenu}
                />
              </div>
            </div>
          </div>
        ) : null}

        <main
          id="konten-utama"
          data-view={view || 'dashboard'}
          data-section={view === 'pengaturan' ? subpage : detail}
          className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-4 md:p-6 lg:p-8"
        >
          {view === 'pengaturan' && !detail && (
            <nav className="ws-settings" aria-label={t('titles.settings')}>
              {settings.map(([slug, label]) => (
                <Link
                  key={slug}
                  href={'/app/pengaturan/' + slug}
                  aria-current={slug === subpage ? 'page' : undefined}
                >
                  {label}
                </Link>
              ))}
            </nav>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
