'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Panel } from '@/app/components/ui';
import type { CompositionValues } from '@/src/features/generate/types';

type Template = { id: string; name: string; config: CompositionValues; updatedAt: string };

async function fetchTemplates(loadFailedMessage: string): Promise<Template[]> {
  const response = await fetch('/v1/templates', { credentials: 'include' });
  const payload = (await response.json().catch(() => null)) as {
    data?: Template[];
    error?: { message?: string };
  } | null;

  if (!response.ok) {
    throw new Error(payload?.error?.message ?? loadFailedMessage);
  }

  return payload?.data ?? [];
}

export function TemplateView() {
  const t = useTranslations('library');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void fetchTemplates(t('template.loadFailed'))
      .then((nextTemplates) => {
        if (cancelled) return;
        setTemplates(nextTemplates);
        setLoading(false);
      })
      .catch((cause) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : t('template.loadFailed'));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [t]);

  const confirmRemove = (id: string) => setConfirmDeleteId(id);
  const cancelRemove = () => setConfirmDeleteId(null);

  const executeRemove = async (template: Template) => {
    setDeleting(true);
    const response = await fetch(`/v1/templates/${template.id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      setError(payload?.error?.message ?? t('template.deleteFailed'));
    } else {
      setTemplates((current) => current.filter((item) => item.id !== template.id));
    }
    setConfirmDeleteId(null);
    setDeleting(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        data-ws-intro=""
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h1 className="text-h1 font-semibold text-brand-ink">{t('template.title')}</h1>
          <p className="text-body-sm text-brand-ink-muted">{t('template.subtitle')}</p>
        </div>
        <Link
          href="/app/generate?saveTemplate=1"
          className="inline-flex min-h-[var(--control-md)] items-center justify-center rounded-md bg-brand-accent px-4 text-white"
        >
          {t('template.createNew')}
        </Link>
      </div>
      {error ? (
        <p role="alert" className="text-body-sm text-brand-danger">
          {error}
        </p>
      ) : null}
      {(!error || templates.length > 0) && (
        <Panel
          title={t('template.savedTemplates')}
          description={t('template.count', { count: templates.length })}
        >
          {loading ? (
            <p className="text-body-sm text-brand-ink-muted">{t('template.loading')}</p>
          ) : templates.length === 0 ? (
            <p data-ws-empty="" className="text-body-sm text-brand-ink-muted">
              {t('template.empty')}
            </p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {templates.map((template) => (
                <li key={template.id} className="rounded-md border border-brand-line p-4">
                  <h2 className="font-semibold text-brand-ink">{template.name}</h2>
                  <p className="mt-1 text-body-sm text-brand-ink-muted">
                    {t('template.questionCount', { count: template.config.questionCount })} ·{' '}
                    {template.config.difficulty} · {template.config.assessmentType}
                  </p>

                  {confirmDeleteId === template.id ? (
                    <div
                      data-confirm=""
                      className="mt-4 flex flex-wrap items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2"
                    >
                      <span className="flex-1 text-body-sm text-red-700">
                        {t('template.deleteConfirm', { name: template.name })}
                      </span>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={deleting}
                        onClick={() => void executeRemove(template)}
                      >
                        {deleting ? t('template.deleting') : t('template.yesDelete')}
                      </Button>
                      <Button
                        type="button"
                        variant="quiet"
                        size="sm"
                        disabled={deleting}
                        onClick={cancelRemove}
                      >
                        {t('template.cancel')}
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        href={`/app/generate?templateId=${template.id}`}
                        className="inline-flex min-h-9 items-center rounded-md bg-brand-accent px-3 text-body-sm text-white"
                      >
                        {t('template.useTemplate')}
                      </Link>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => confirmRemove(template.id)}
                      >
                        {t('template.delete')}
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}
    </div>
  );
}
