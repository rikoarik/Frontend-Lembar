'use client';
import { chosenPlan } from '@/src/lib/marketing/planChoice';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Panel } from '@/app/components/ui';
import { formatPrice, formatTokenLimit } from '@/src/lib/api/plans';
import type { MePlanData, PublicPlan } from '@/src/lib/api/plans';
import { planPricePublishable } from '@/src/lib/api/publicPlansSchema';
import { useLocaleFormat } from '@/src/i18n/useLocaleFormat';

type EntitlementState = 'free' | 'active' | 'grace' | 'blocked' | 'expired';

const WA_LINK = 'https://wa.me/6285784255112';
const UPGRADE_OPTIONS = ['pro', 'plus'] as const;

function TokenMeter({ used, limit }: { used: number; limit: number | null }) {
  const t = useTranslations('subscription.token');
  const { number } = useLocaleFormat();
  if (limit === null) {
    return (
      <div className="flex flex-col gap-1.5" aria-label={t('unlimitedAria')}>
        <div className="flex justify-between text-body-xs text-brand-muted">
          <span>{t('usedThisMonth')}</span>
          <span>
            {number(used)} / {t('unlimited')}
          </span>
        </div>
      </div>
    );
  }
  const pct = Math.min(100, Math.round((used / limit) * 100));
  const isHigh = pct >= 80;
  return (
    <div
      className="flex flex-col gap-1.5"
      aria-label={t('usedAria', {
        used: number(used),
        limit: number(limit),
      })}
    >
      <div className="flex justify-between text-body-xs text-brand-muted">
        <span>{t('usedThisMonth')}</span>
        <span>
          {number(used)} / {number(limit)}
        </span>
      </div>
      <div
        className="h-2 rounded-full bg-brand-line overflow-hidden"
        role="progressbar"
        aria-valuenow={used}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-label={t('percentAria', { percent: pct })}
      >
        <div
          className={`h-full rounded-full transition-all ${isHigh ? 'bg-amber-500' : 'bg-brand-accent'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function PlanUsageSettingsPage() {
  const t = useTranslations('subscription');
  const { number } = useLocaleFormat();
  const [plan, setPlan] = useState<MePlanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [upgradePlan, setUpgradePlan] = useState<'pro' | 'plus'>('pro');
  const [catalog, setCatalog] = useState<PublicPlan[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetch('/v1/me/plan', { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error(t('error.load'));
        return res.json() as Promise<{ data: MePlanData }>;
      })
      .then((json) => {
        if (cancelled) return;
        setPlan(json.data);
        setLoading(false);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message || t('error.load'));
        setLoading(false);
      });
    // Upgrade prices are commercial data owned by the plan catalog. They are
    // fetched at runtime and never hardcoded in the message catalogs
    // (docs/product/PRD.md §16, decision D-009).
    fetch('/v1/public/plans')
      .then((res) => (res.ok ? (res.json() as Promise<{ data?: PublicPlan[] }>) : null))
      .then((json) => {
        if (cancelled || !json) return;
        // /v1/public/plans is our own BFF route, so it already withholds rows
        // the owner has not authorised (planPricePublishable). Filtering again
        // here is what keeps a *future* unpriced row from leaking onto this
        // screen: the gate has to hold on whichever side of the boundary the
        // value is read, because the flag is baked into the server bundle and
        // is not visible to this client component.
        const rows = Array.isArray(json.data) ? json.data : [];
        const published = rows.filter(planPricePublishable);
        setCatalog(published);
        const selected = chosenPlan(window.location.search);
        if (selected && published.some((row) => row.key === selected)) setUpgradePlan(selected);
      })
      .catch(() => {
        // Without a catalog the price slot stays neutral instead of showing a stale number.
      });
    return () => {
      cancelled = true;
    };
    // The translator identity is stable per locale; re-fetching on every render is not desired.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <div className="flex flex-col gap-1">
          <h1 data-settings-heading="" className="text-brand-ink font-semibold text-body-xl">
            {t('title')}
          </h1>
        </div>
        <div className="h-40 animate-pulse rounded-2xl bg-[#dceae0]" aria-busy="true" />
        <div className="h-60 animate-pulse rounded-2xl bg-[#dceae0]" aria-busy="true" />
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <h1 data-settings-heading="" className="text-brand-ink font-semibold text-body-xl">
          {t('title')}
        </h1>
        <div
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          {error || t('error.unavailable')}
        </div>
      </div>
    );
  }

  const state: EntitlementState =
    plan.entitlementState ?? (plan.plan === 'free' ? 'free' : 'active');
  const planLabel =
    plan.catalog?.displayName ?? (plan.plan === 'free' ? t('fallbackPlanName') : plan.plan);
  const tokenLimit = plan.tokenMonthlyLimit ?? plan.catalog?.tokenMonthlyLimit ?? null;
  const tokenUsed = plan.tokenUsedThisMonth ?? 0;
  const isPaidPlan = plan.plan !== 'free';

  /**
   * Price for an upgrade option, read from the live catalog. Returns null when
   * the catalog has no active row for that plan, so the UI falls back to the
   * neutral "follows the catalog" copy instead of printing a stale number.
   */
  const upgradePrice = (option: 'pro' | 'plus'): string | null => {
    const entry = catalog.find((item) => item.key === option);
    if (!entry || entry.priceAmount <= 0) return null;
    return formatPrice(entry, number);
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col gap-1">
        <h1 data-settings-heading="" className="text-brand-ink font-semibold text-body-xl">
          {t('title')}
        </h1>
        <p className="text-body-sm text-[#50665d]">{t('description')}</p>
      </div>

      {/* Current plan status */}
      <Panel>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-body-lead text-brand-ink">
                {t(`states.${state}.heading`)}
              </p>
              <p className="text-body-sm text-[#50665d] mt-0.5">{planLabel}</p>
            </div>
          </div>
          <p className="text-body-sm text-[#50665d]">
            {t(`states.${state}.body`, { whatsapp: WA_LINK })}
          </p>
        </div>
      </Panel>

      {/* Token usage */}
      <Panel>
        <div className="flex flex-col gap-4">
          <p className="font-semibold text-body-lead text-brand-ink">{t('token.usageTitle')}</p>
          <TokenMeter used={tokenUsed} limit={tokenLimit} />
          <p className="text-body-xs text-[#50665d]">
            {t('token.quotaNote', { quota: formatTokenLimit(tokenLimit, number) })}
          </p>
        </div>
      </Panel>

      {/* Upgrade section — only shown for free non-trial users */}
      {!isPaidPlan && plan.entitlementSource !== 'trial' && (
        <Panel>
          <div className="flex flex-col gap-4">
            <div>
              <p className="font-semibold text-body-lead text-brand-ink">{t('upgrade.title')}</p>
              <p className="text-body-sm text-[#50665d] mt-0.5">{t('upgrade.description')}</p>
            </div>
            <div
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
              role="radiogroup"
              aria-label={t('upgrade.chooseAria')}
            >
              {UPGRADE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={upgradePlan === option}
                  onClick={() => setUpgradePlan(option)}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    upgradePlan === option
                      ? 'border-brand-accent bg-brand-accent/5'
                      : 'border-[#d6e3da] bg-white hover:bg-[#eff7f1]'
                  }`}
                >
                  <span className="block text-body-sm font-semibold text-brand-ink">
                    {t(`upgrade.plans.${option}.label`)}
                  </span>
                  <span className="block text-body-xs text-[#50665d]">
                    {upgradePrice(option) ?? t('upgrade.priceFromCatalog')}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-body-sm text-[#50665d]">{t('upgrade.error.notConfigured')}</p>
            <Link
              href={WA_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center rounded-md bg-brand-accent px-4 py-3 text-white"
            >
              {t('upgrade.error.contactWhatsapp')}
            </Link>
          </div>
        </Panel>
      )}
    </div>
  );
}
