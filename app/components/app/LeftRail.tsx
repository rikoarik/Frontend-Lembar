'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { ActiveRole, WorkspaceKind } from '@/src/types/auth';

type LeftRailProps = {
  activeWorkspaceKind: WorkspaceKind;
  activeRole: ActiveRole;
  workspaceSwitcher?: React.ReactNode;
  accountMenu?: React.ReactNode;
  onNavigate?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
};

const PRIMARY_NAV = [
  { href: '/app', labelKey: 'nav.beranda', icon: 'home' },
  { href: '/app/generate', labelKey: 'nav.buatLembar', icon: 'auto_awesome' },
  { href: '/app/riwayat', labelKey: 'nav.riwayat', icon: 'history' },
] as const;

const LIBRARY_NAV = [
  { href: '/app/materi', labelKey: 'nav.materi', icon: 'auto_stories' },
  { href: '/app/bank-soal', labelKey: 'nav.bankSoal', icon: 'inventory_2' },
  { href: '/app/template', labelKey: 'nav.template', icon: 'description' },
] as const;

const SUPPORT_NAV = [{ href: '/app/bantuan', labelKey: 'nav.bantuan', icon: 'help' }] as const;

const SCHOOL_ONLY_NAV = [
  {
    href: '/app/kelas',
    labelKey: 'nav.kelas',
    icon: 'groups',
    entitlement: 'school_admin' as const,
  },
  {
    href: '/app/analitik',
    labelKey: 'nav.analitik',
    icon: 'monitoring',
    entitlement: 'school_admin' as const,
  },
  {
    href: '/school',
    labelKey: 'nav.adminSekolah',
    icon: 'apartment',
    entitlement: 'school_admin' as const,
  },
];

function roleAllows(activeRole: ActiveRole, entitlement: ActiveRole): boolean {
  if (entitlement === 'school_admin') {
    return activeRole === 'school_admin' || activeRole === 'superadmin';
  }
  return true;
}

function NavLink({
  href,
  label,
  icon,
  active,
  collapsed,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: string;
  active: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      aria-current={active ? 'page' : undefined}
      className={[
        'group flex min-h-11 items-center rounded-xl text-[14px] font-medium transition-colors',
        collapsed ? 'justify-center px-2' : 'gap-3 px-3',
        active
          ? 'bg-[#0b493a] text-white'
          : 'text-[#42564A] hover:bg-[#E5EDE0] hover:text-[#0F172A]',
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className={[
          'material-symbols-outlined text-[18px]',
          active ? 'text-white' : 'text-[#65736B] group-hover:text-[#0F172A]',
        ].join(' ')}
      >
        {icon}
      </span>
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );
}

function NavSection({
  label,
  collapsed,
  children,
}: {
  label?: string;
  collapsed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        collapsed ? (
          <div className="my-1.5 border-t border-[#D4DDD2]" />
        ) : (
          <div className="px-3 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#65736B]">
            {label}
          </div>
        )
      ) : null}
      {children}
    </div>
  );
}

export function LeftRail({
  activeWorkspaceKind,
  activeRole,
  workspaceSwitcher,
  accountMenu,
  onNavigate,
  collapsed = false,
  onToggleCollapse,
}: LeftRailProps) {
  const t = useTranslations('appShell');
  const pathname = usePathname() ?? '/app';
  const schoolItems =
    activeWorkspaceKind === 'school'
      ? SCHOOL_ONLY_NAV.filter((item) => roleAllows(activeRole, item.entitlement))
      : [];

  const isActive = (href: string) =>
    href === '/app' ? pathname === '/app' : pathname.startsWith(href);

  return (
    <nav
      aria-label={t('nav.primaryLabel')}
      className={[
        'flex h-full shrink-0 flex-col border-r border-[#d8e3dc] bg-white transition-all duration-200 ease-in-out',
        onNavigate ? 'w-full' : collapsed ? 'w-[70px]' : 'w-[244px]',
      ].join(' ')}
    >
      {workspaceSwitcher ? (
        <div className="shrink-0 border-b border-[#D4DDD2] p-3">{workspaceSwitcher}</div>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-4">
        <NavSection collapsed={collapsed}>
          {PRIMARY_NAV.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={t(item.labelKey)}
              icon={item.icon}
              active={isActive(item.href)}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </NavSection>

        <NavSection label={t('sections.library')} collapsed={collapsed}>
          {LIBRARY_NAV.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={t(item.labelKey)}
              icon={item.icon}
              active={isActive(item.href)}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </NavSection>

        {schoolItems.length > 0 ? (
          <NavSection label={t('sections.school')} collapsed={collapsed}>
            {schoolItems.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={t(item.labelKey)}
                icon={item.icon}
                active={isActive(item.href)}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </NavSection>
        ) : null}

        <NavSection label={t('sections.help')} collapsed={collapsed}>
          {SUPPORT_NAV.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={t(item.labelKey)}
              icon={item.icon}
              active={isActive(item.href)}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </NavSection>
      </div>

      {accountMenu ? (
        <div className="shrink-0 border-t border-[#D4DDD2] p-3">{accountMenu}</div>
      ) : null}
    </nav>
  );
}
