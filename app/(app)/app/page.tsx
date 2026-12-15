'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import {
  ArrowRight,
  Add,
  DocumentText,
  TickCircle,
  ArchiveBook,
  Edit2,
  Clock,
  Folder2,
  DocumentCopy,
} from 'iconsax-react';
import styles from './dashboard.module.css';
import Link from 'next/link';
import { Button } from '@/app/components/ui';
import { apiClient } from '@/src/lib/api/client';
import type { components } from '@/src/lib/api/schema';
import { useWorkspace } from '@/src/features/workspace/workspaceContext';
import { readActiveJob } from '@/src/features/jobs/activeJobStorage';
import { jobService } from '@/src/services/jobs/jobService';

type DashboardData = components['schemas']['DashboardSummaryResponse']['data'];

type State =
  | { status: 'loading' }
  | { status: 'empty'; message: string; workspaceName: string }
  | { status: 'populated'; data: DashboardData }
  | { status: 'error' };

type ActiveJobState = {
  jobId: string;
  percent?: number;
  hidden?: boolean;
};

function subscribeToActiveJobStorage() {
  return () => undefined;
}

function getServerActiveJobId() {
  return null;
}

function ActiveJobBanner({ workspaceId }: { workspaceId: string }) {
  const t = useTranslations('dashboard');
  const storedJobId = useSyncExternalStore(
    subscribeToActiveJobStorage,
    () => readActiveJob(workspaceId)?.jobId ?? null,
    getServerActiveJobId,
  );
  const [polledJob, setPolledJob] = useState<ActiveJobState | null>(null);

  useEffect(() => {
    if (!storedJobId) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const poll = async () => {
      const result = await jobService.getJob(storedJobId);
      if (cancelled) return;
      if (!result.ok) {
        setPolledJob({ jobId: storedJobId, hidden: true });
        return;
      }

      const job = result.value;
      if (['succeeded', 'partially_succeeded', 'failed', 'cancelled'].includes(job.status)) {
        setPolledJob({ jobId: storedJobId, hidden: true });
        return;
      }

      const percent = typeof job.progressPercent === 'number' ? job.progressPercent : undefined;
      setPolledJob({ jobId: storedJobId, percent });
      timer = setTimeout(() => void poll(), 2000);
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer !== null) clearTimeout(timer);
    };
  }, [storedJobId]);

  const activeJob =
    storedJobId && polledJob?.jobId === storedJobId && !polledJob.hidden
      ? polledJob
      : storedJobId && polledJob?.jobId !== storedJobId
        ? { jobId: storedJobId }
        : null;

  if (!activeJob) return null;

  return (
    <Link
      href={`/app/jobs/${activeJob.jobId}`}
      className="flex items-center gap-3 rounded-2xl border border-[#b3d8c3] bg-[#ebf8ef] px-4 py-3 hover:bg-[#e2f6ea] transition-colors"
      aria-live="polite"
    >
      <span
        className="material-symbols-outlined text-[20px] text-[#11684a] animate-spin"
        style={{ animationDuration: '2s' }}
      >
        progress_activity
      </span>
      <div className="flex-1 min-w-0">
        <span className="text-[13px] font-semibold text-[#11684a]">{t('activeJob.running')}</span>
        {activeJob.percent !== undefined ? (
          <div className="mt-1 h-1.5 w-full rounded-full bg-[#bfddc9]">
            <div
              className="h-full rounded-full bg-[#11684a] transition-all duration-500"
              style={{ width: `${activeJob.percent}%` }}
            />
          </div>
        ) : (
          <div className="mt-1 h-1.5 w-full rounded-full bg-[#bfddc9] overflow-hidden">
            <div className="h-full w-1/3 rounded-full bg-[#11684a] animate-pulse" />
          </div>
        )}
      </div>
      <span className="text-[12px] text-[#11684a] font-medium whitespace-nowrap">
        {activeJob.percent !== undefined ? `${activeJob.percent}%` : t('activeJob.processing')}
      </span>
    </Link>
  );
}

const quickActions = [
  ['generate', '/app/generate', Edit2],
  ['history', '/app/riwayat', Clock],
  ['bank', '/app/bank-soal', ArchiveBook],
  ['template', '/app/template', DocumentCopy],
] as const;

function Skeleton() {
  const t = useTranslations('dashboard');
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label={t('loadingLabel')}>
      <div className="h-28 animate-pulse rounded-2xl bg-[#dfe9df]" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#dfe9df]" />
        ))}
      </div>
      <div className="h-48 animate-pulse rounded-2xl bg-[#dfe9df]" />
    </div>
  );
}

export default function AppDashboardPage() {
  const { activeWorkspace } = useWorkspace();
  return <WorkspaceDashboard key={activeWorkspace.id} />;
}

function WorkspaceDashboard() {
  const { displayName, activeWorkspace } = useWorkspace();
  const t = useTranslations('dashboard');
  const [state, setState] = useState<State>({ status: 'loading' });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    void apiClient
      .GET('/v1/dashboard/summary')
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) {
          setState({ status: 'error' });
          return;
        }
        if (data.data.emptyState.isEmpty) {
          setState({
            status: 'empty',
            message: data.data.emptyState.message,
            workspaceName: data.data.workspace.name,
          });
          return;
        }
        setState({ status: 'populated', data: data.data });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' });
      });

    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  if (state.status === 'loading') return <Skeleton />;

  if (state.status === 'error') {
    return (
      <div
        className="mx-auto flex max-w-lg flex-col gap-4 rounded-2xl border border-[#e6dfd4] bg-white p-6"
        role="alert"
      >
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.03em] text-[#171717]">
            {t('error.title')}
          </h2>
          <p className="mt-1 text-[13px] text-[#6d665d]">{t('error.load')}</p>
        </div>
        <div>
          <Button
            size="sm"
            onClick={() => {
              setState({ status: 'loading' });
              setRetryKey((key) => key + 1);
            }}
          >
            {t('error.retry')}
          </Button>
        </div>
      </div>
    );
  }

  const firstName = displayName.trim().split(/\s+/)[0] || t('greeting.fallbackName');
  const empty = state.status === 'empty';
  const name = empty ? state.workspaceName : state.data.workspace.name;
  const metrics = empty ? null : state.data.metrics;
  const summary = metrics
    ? ([
        ['assessmentsTotal', 'assessments-total', metrics.assessments.total, DocumentText],
        ['inReview', 'assessments-review', metrics.assessments.inReview, Edit2],
        ['final', 'assessments-final', metrics.assessments.final, TickCircle],
        ['sourcesReady', 'sources-ready', metrics.sources.ready, Folder2],
      ] as const)
    : [];
  const counts = metrics?.assessments;
  return (
    <div className={styles.board}>
      <ActiveJobBanner workspaceId={activeWorkspace.id} />
      <section className={styles.welcome}>
        <div>
          <span>{name}</span>
          <h2>{t(empty ? 'greeting.emptyTitle' : 'greeting.hello', { name: firstName })}</h2>
          <p>
            {empty
              ? state.message || t('greeting.emptyDescription', { workspace: name })
              : t('greeting.subtitle')}
          </p>
          <div className={styles.links}>
            <Link href="/app/generate">
              <Add aria-hidden color="currentColor" size={20} />
              {t(empty ? 'actions.createFirst' : 'actions.create')}
            </Link>
            <Link href={empty ? '/app/template' : '/app/riwayat'}>
              {t(empty ? 'actions.viewTemplates' : 'actions.openHistory')}
              <ArrowRight aria-hidden color="currentColor" size={17} />
            </Link>
          </div>
        </div>
      </section>
      {metrics && (
        <dl className={styles.metrics}>
          {summary.map(([label, tag, value, Icon]) => (
            <div key={tag}>
              <dt>
                <Icon size={19} color="currentColor" aria-hidden />
                {t('metrics.' + label)}
              </dt>
              <dd data-testid={'metric-' + tag}>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className={styles.grid}>
        <section className={styles.actions}>
          <h3>{t('quickActions.title')}</h3>
          {quickActions.map(([key, url, Icon]) => (
            <Link key={key} href={url}>
              <span>
                <Icon size={21} color="currentColor" aria-hidden />
              </span>
              <div>
                <strong>{t('quickActions.' + key + '.title')}</strong>
                <p>{t('quickActions.' + key + '.description')}</p>
              </div>
              <ArrowRight size={18} color="currentColor" aria-hidden />
            </Link>
          ))}
        </section>
        <section className={styles.status}>
          {counts && counts.total > 0 && (
            <>
              <h3>{t('metrics.progress')}</h3>
              <div className={styles.bar} aria-hidden>
                {[counts.draft, counts.inReview, counts.final].map((v, i) => (
                  <span key={i} style={{ width: (100 * v) / counts.total + '%' }} />
                ))}
              </div>
              <dl className={styles.legend}>
                {(['draft', 'inReview', 'final'] as const).map((key) => (
                  <div key={key}>
                    <dt>{t('metrics.' + key)}</dt>
                    <dd>{counts[key]}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          <h3>{t('status.title')}</h3>
          <dl>
            <div>
              <dt>{t('status.type')}</dt>
              <dd>
                {t(activeWorkspace.kind === 'school' ? 'status.typeSchool' : 'status.typePersonal')}
              </dd>
            </div>
            <div>
              <dt>{t('status.role')}</dt>
              <dd>{t('roles.' + activeWorkspace.activeRole)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
