'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { useRoles, activeRoleFromPathname, roleLabelKey, type Role } from './useRoles';

/**
 * Compact pill-bar role switcher.
 * Shows only when the user has 2+ roles.
 * Clicking a pill does a hard redirect (window.location.href) so session state stays fresh.
 */
export function RoleSwitcher() {
  const t = useTranslations('admin');
  const pathname = usePathname() ?? '/';
  const roles = useRoles();
  const activeRole = activeRoleFromPathname(pathname);

  // Don't render anything while loading or if user has a single role
  if (roles === null || roles.length < 2) return null;

  // Only show roles the user actually has (filter out any mismatches)
  const availableRoles = roles.filter((r) => ROLE_PATHS_MAP[r]);

  if (availableRoles.length < 2) return null;

  return (
    <div className="flex items-center gap-1 rounded-full border border-[#dae6de] bg-[#f4f8f4]/90 p-0.5 shadow-sm">
      {availableRoles.map((role) => {
        const isActive = role === activeRole;
        return (
          <form key={role} action="/v1/me/roles" method="post">
            <button
              type="submit"
              aria-pressed={isActive}
              name="role"
              value={role}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-full transition-all ${
                isActive
                  ? 'bg-[#104b3b] text-white shadow-sm'
                  : 'text-[#57534e] hover:text-[#104b3b] hover:bg-[#e3efe6]'
              }`}
            >
              {t(roleLabelKey(role))}
            </button>
          </form>
        );
      })}
    </div>
  );
}

/** Quick lookup so we can filter roles to known values */
const ROLE_PATHS_MAP: Record<Role, string> = {
  teacher: '/app',
  school_admin: '/school',
  superadmin: '/ops',
};
