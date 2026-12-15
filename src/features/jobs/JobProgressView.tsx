'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { JobProgressPanel } from '@/src/features/jobs/JobProgressPanel';
import { useJobProgress } from '@/src/features/jobs/state/useJobProgress';
import { useWorkspace } from '@/src/features/workspace/workspaceContext';
import { clearActiveJob, readActiveJob } from '@/src/features/jobs/activeJobStorage';
import type { JobSnapshot } from '@/src/features/jobs/types';
import { jobService } from '@/src/services/jobs/jobService';

type JobProgressViewProps = {
  jobId: string;
};

export function JobProgressView({ jobId }: JobProgressViewProps) {
  const t = useTranslations('jobs');
  const router = useRouter();
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace.id;
  const subscribeToActiveJob = useCallback(() => () => {}, []);
  const getSavedReviewMode = useCallback((): JobSnapshot['reviewMode'] => {
    const activeJob = readActiveJob(workspaceId);
    return activeJob?.jobId === jobId ? activeJob.reviewMode : undefined;
  }, [jobId, workspaceId]);
  const savedReviewMode = useSyncExternalStore(
    subscribeToActiveJob,
    getSavedReviewMode,
    () => undefined,
  );

  const { job, loading, error, cancelling, refresh, cancel } = useJobProgress({
    jobId,
    workspaceId,
  });

  const onRetry = useCallback(async () => {
    const result = await jobService.recoverJob(jobId);
    if (result.ok) {
      void refresh();
    } else {
      clearActiveJob(workspaceId);
      router.push('/app/generate');
    }
  }, [jobId, workspaceId, refresh, router]);

  const jobWithReviewMode =
    job && !job.reviewMode && savedReviewMode ? { ...job, reviewMode: savedReviewMode } : job;

  return (
    <div className="flex flex-col gap-4">
      <div data-ws-intro="" className="flex flex-col gap-1">
        <h1 className="text-h1 font-semibold text-brand-ink">{t('viewTitle')}</h1>
        <p className="text-body-sm text-brand-ink-muted">{t('viewSubtitle')}</p>
      </div>
      <JobProgressPanel
        job={jobWithReviewMode}
        loading={loading}
        error={error}
        cancelling={cancelling}
        onCancel={() => void cancel()}
        onRefresh={() => void refresh()}
        onRetry={onRetry}
      />
    </div>
  );
}
