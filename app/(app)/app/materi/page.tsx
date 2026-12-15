'use client';
import { Library } from '@/src/features/materials/Library';
import { useWorkspace } from '@/src/features/workspace/workspaceContext';
export default function Page() {
  const { activeWorkspace: w } = useWorkspace();
  return <Library key={w.id} workspace={w.id} school={w.kind === 'school'} />;
}
