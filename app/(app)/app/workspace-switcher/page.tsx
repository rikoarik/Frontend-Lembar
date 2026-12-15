'use client';
import { useTranslations } from 'next-intl';
import { WorkspaceSwitcher } from '@/app/components/app/WorkspaceSwitcher';
import { useWorkspace } from '@/src/features/workspace/workspaceContext';

export default function WorkspaceSwitcherPage() {
  const { activeWorkspace, workspaces, switchWorkspace } = useWorkspace();
  const t = useTranslations('appShell.workspaceSwitcher');
  return (
    <div className="flex flex-col gap-5">
      <div data-ws-intro="">
        <h1>{t('listLabel')}</h1>
        <p>{t('currentAria', { name: activeWorkspace.name })}</p>
      </div>
      <WorkspaceSwitcher
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspace.id}
        onSelect={switchWorkspace}
      />
    </div>
  );
}
