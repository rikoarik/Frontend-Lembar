'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Buildings, Personalcard } from 'iconsax-react';
import { Dropdown } from '../ui/Dropdown';
import type { Workspace } from '@/src/features/workspace/workspaceContext';

type WorkspaceSwitcherProps = {
  workspaces: Workspace[];
  activeWorkspaceId: string;
  onSelect: (workspaceId: string) => void | boolean | Promise<void | boolean>;
  compact?: boolean;
};
export function WorkspaceSwitcher({
  workspaces,
  activeWorkspaceId,
  onSelect,
  compact = false,
}: WorkspaceSwitcherProps) {
  const t = useTranslations('appShell.workspaceSwitcher');
  const space = useTranslations('workspace');
  const [switching, setSwitching] = useState(false);
  const [failed, setFailed] = useState(false);
  const active = workspaces.find((w) => w.id === activeWorkspaceId);
  const name = active?.name ?? space('personalName');
  const Icon = active?.kind === 'school' ? Buildings : Personalcard;
  const display = (
    <span className="flex min-w-0 items-center gap-2 text-left">
      <Icon size={22} aria-hidden color="currentColor" className="shrink-0" />
      {!compact && (
        <span className="min-w-0 flex flex-col">
          <span className="font-medium text-xs text-[#52695e]">{t('label')}</span>
          <strong className="truncate font-semibold">{switching ? t('switching') : name}</strong>
        </span>
      )}
    </span>
  );
  if (workspaces.length < 2)
    return (
      <div
        title={name}
        className="flex justify-center items-center rounded-xl bg-[#eaf4eb] text-[#144b37] p-3 text-sm"
      >
        {display}
      </div>
    );
  return (
    <div className="w-full min-w-0">
      <Dropdown
        variant={compact ? 'icon' : 'workspace'}
        display={display}
        aria-label={t('label') + ' ' + name}
        listLabel={t('listLabel')}
        disabled={switching}
        options={workspaces.map((w) => ({ value: w.id, label: w.name }))}
        value={activeWorkspaceId}
        onValueChange={async (id) => {
          setSwitching(true);
          setFailed(false);
          try {
            if ((await onSelect(id)) === false) setFailed(true);
          } catch {
            setFailed(true);
          } finally {
            setSwitching(false);
          }
        }}
      />
      {failed && (
        <p role="alert" className="text-xs text-brand-danger mt-2">
          {t('switchFailed')}
        </p>
      )}
    </div>
  );
}
