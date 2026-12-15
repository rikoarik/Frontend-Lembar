'use client';
import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';
import { chosenPlan } from '@/src/lib/marketing/planChoice';
const subscribe = () => () => undefined;
export function usePlanQuery() {
  return useSyncExternalStore(
    subscribe,
    () => chosenPlan(window.location.search),
    () => null,
  );
}
export function PlanNotice() {
  const t = useTranslations('marketing.site');
  const price = useTranslations('pricing.plans');
  const plan = usePlanQuery();
  return plan ? (
    <div className="rounded-lg bg-brand-surface p-4 text-sm">
      <strong>
        {t('plan')} · {price(plan + '.name')}
      </strong>
      <p>{t('planHint')}</p>
    </div>
  ) : null;
}
