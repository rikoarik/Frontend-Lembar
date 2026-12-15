'use client';

import { use, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MetadataForm } from '@/src/features/output/MetadataForm';
import { StudentWorksheetRenderer } from '@/src/features/output/StudentWorksheetRenderer';
import { TeacherKeyRenderer } from '@/src/features/output/TeacherKeyRenderer';
import type { PrintDTO, PrintMetadata } from '@/src/features/output/types';
import { loadPrintTemplate, savePrintTemplate } from '@/src/features/output/printTemplateStorage';

const blankMetadata: PrintMetadata = {
  schoolName: '',
  teacherName: '',
  subject: '',
  class: '',
  date: '',
  duration: '',
  instructions: '',
  headerTemplate: 'official',
};

type Params = { params: Promise<{ assessmentId: string }> };
type SectionKey = 'student' | 'teacher' | 'metadata';

export default function OutputPage({ params }: Params) {
  const { assessmentId } = use(params);
  return <OutputCenterContent assessmentId={assessmentId} />;
}

export function OutputCenterContent({ assessmentId }: { assessmentId: string }) {
  const t = useTranslations('output');
  const router = useRouter();
  // ponytail: ref prevents router identity churn from re-firing the fetch effect
  const routerRef = useRef(router);
  const [dto, setDto] = useState<PrintDTO | null>(null);
  const [metadata, setMetadata] = useState<PrintMetadata>(blankMetadata);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState<Record<SectionKey, boolean>>({
    student: true,
    teacher: true,
    metadata: true,
  });

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useEffect(() => {
    let active = true;
    void fetch(`/v1/assessments/${encodeURIComponent(assessmentId)}/print`, {
      credentials: 'include',
    })
      .then(async (response) => {
        if (response.status === 401) {
          routerRef.current.replace('/masuk');
          return null;
        }
        const body = (await response.json().catch(() => null)) as {
          data?: PrintDTO;
          error?: { message?: string };
        } | null;
        if (!response.ok || !body?.data)
          throw new Error(body?.error?.message ?? t('outputCenter.loadFailed'));
        return body.data;
      })
      .then((next) => {
        if (!active || !next) return;
        setDto(next);
        setMetadata({ ...blankMetadata, ...loadPrintTemplate(), ...(next.metadata ?? {}) });
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : t('outputCenter.loadFailed'));
      });
    return () => {
      active = false;
    };
  }, [assessmentId, t]);

  const toggle = (key: SectionKey) =>
    setVisible((current) => ({ ...current, [key]: !current[key] }));

  if (error) return <p role="alert">{error}</p>;
  if (!dto) return <div aria-busy="true">{t('outputCenter.loading')}</div>;

  const dtoWithMetadata = { ...dto, ...(visible.metadata ? { metadata } : {}) };

  return (
    <div className="flex flex-col gap-4">
      <header data-ws-intro="">
        <h1 className="text-h1 font-semibold text-brand-ink">{t('outputCenter.title')}</h1>
        <p className="text-body-sm text-brand-ink-muted">
          {dto.title} · {t('outputCenter.questionCount', { count: dto.questionCount })}
        </p>
      </header>

      <div
        data-testid="output-center-layout"
        className="grid gap-4 lg:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)]"
      >
        <aside
          aria-label={t('outputCenter.controlsAria')}
          className="order-1 flex flex-col gap-4 lg:order-none"
        >
          <div className="flex flex-wrap gap-2" aria-label={t('outputCenter.sectionControlsAria')}>
            <Toggle
              label={t('outputCenter.studentSheet')}
              show={visible.student}
              onClick={() => toggle('student')}
            />
            <Toggle
              label={t('outputCenter.teacherKey')}
              show={visible.teacher}
              onClick={() => toggle('teacher')}
            />
            <Toggle
              label={t('outputCenter.metadata')}
              show={visible.metadata}
              onClick={() => toggle('metadata')}
            />
          </div>

          {visible.metadata ? (
            <section
              aria-label={t('outputCenter.metadataAria')}
              className="rounded-md border border-brand-line p-4"
            >
              <MetadataForm
                value={metadata}
                onChange={setMetadata}
                onSave={(next) => {
                  setMetadata(next);
                  savePrintTemplate(next);
                }}
                onCancel={() => setMetadata(dto.metadata ?? blankMetadata)}
              />
            </section>
          ) : null}
        </aside>

        <section
          aria-label={t('outputCenter.previewAria')}
          className="order-2 flex flex-col gap-4 lg:sticky lg:top-4 lg:self-start"
        >
          {visible.student ? (
            <section
              aria-label={t('outputCenter.studentSheet')}
              className="rounded-md border border-brand-line p-4"
            >
              <StudentWorksheetRenderer dto={dtoWithMetadata} />
            </section>
          ) : null}

          {visible.teacher ? (
            <section
              aria-label={t('outputCenter.teacherKey')}
              className="rounded-md border border-brand-line p-4"
            >
              <TeacherKeyRenderer dto={dtoWithMetadata} />
            </section>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function Toggle({ label, show, onClick }: { label: string; show: boolean; onClick: () => void }) {
  const t = useTranslations('output');
  return (
    <button
      type="button"
      className="inline-flex min-h-[var(--control-md)] items-center rounded-md border border-brand-line px-4"
      onClick={onClick}
    >
      {t(show ? 'outputCenter.toggleHide' : 'outputCenter.toggleShow', {
        label: label.toLowerCase(),
      })}
    </button>
  );
}
