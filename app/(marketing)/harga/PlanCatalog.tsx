'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { ArrowRight, Book1, Buildings, TickCircle, Refresh2 } from 'iconsax-react';
import type { PublicPlan } from '@/src/lib/api/plans';
import styles from '../home.module.css';
import section from '../sections.module.css';

export default function PlanCatalog({
  plans,
  children,
}: {
  plans: PublicPlan[];
  children?: ReactNode;
}) {
  const t = useTranslations('pricing');
  const { number } = useFormatter();
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const both =
    plans.some((p) => p.priceAmount > 0 && p.billingPeriod === 'monthly') &&
    plans.some((p) => p.priceAmount > 0 && p.billingPeriod === 'yearly');
  const visible = plans.filter(
    (p) => !both || p.priceAmount === 0 || !p.billingPeriod || p.billingPeriod === period,
  );
  const features = Array.from(new Set(visible.flatMap((plan) => plan.features)));
  const price = (p: PublicPlan) =>
    number(p.priceAmount, { style: 'currency', currency: p.currency, maximumFractionDigits: 0 });
  const periodText = (p: PublicPlan) =>
    p.priceAmount === 0
      ? t('priceFree')
      : p.billingPeriod
        ? t(p.billingPeriod === 'yearly' ? 'perYear' : 'perMonth')
        : '';
  const quota = (p: PublicPlan) =>
    p.tokenMonthlyLimit === null
      ? t('quotaFromCatalog')
      : t('quotaPerMonth', { count: number(p.tokenMonthlyLimit) });
  const standard = (p: PublicPlan) => ['free', 'pro', 'plus'].includes(p.key);
  const name = (p: PublicPlan) => (standard(p) ? t('plans.' + p.key + '.name') : p.displayName);
  const arrow = <ArrowRight color="currentColor" size={18} aria-hidden />;
  return (
    <>
      <section className={section.pricing}>
        <div className={styles.wrap}>
          {children}
          {both && (
            <div className={section.segments} role="group" aria-label={t('period')}>
              {(['monthly', 'yearly'] as const).map((key) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={period === key}
                  onClick={() => setPeriod(key)}
                >
                  {t(key)}
                </button>
              ))}
            </div>
          )}
          <div className={section.cards} key={both ? period : 'all'}>
            {visible.map((plan) => (
              <article
                key={plan.key}
                className={plan.key === 'pro' ? section.highlight : undefined}
              >
                <div className={section.cardTop}>
                  <h2>{name(plan)}</h2>
                  {plan.key === 'pro' && <span>{t('popular')}</span>}
                </div>
                {standard(plan) && <p>{t('plans.' + plan.key + '.subtitle')}</p>}
                <div className={section.amount}>
                  {price(plan)} <small>{periodText(plan)}</small>
                </div>
                <ul>
                  {[
                    quota(plan),
                    ...plan.features,
                    ...(plan.priceAmount === 0 ? [t('noCard')] : []),
                  ].map((feature, i) => (
                    <li key={i}>
                      <TickCircle color="currentColor" size={18} aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link className={styles.primary} href="/daftar">
                  {standard(plan) ? t('plans.' + plan.key + '.cta') : t('cta.register')}
                  {arrow}
                </Link>
              </article>
            ))}
            {!visible.length && (
              <article>
                <Book1 size={28} color="currentColor" aria-hidden />
                <h2>{t('individual')}</h2>
                <p>{t('individualBody')}</p>
                <Link href="/daftar" className={styles.primary}>
                  {t('plans.free.cta')}
                  {arrow}
                </Link>
              </article>
            )}
            <article className={section.schoolPlan}>
              <Buildings size={28} color="currentColor" aria-hidden />
              <h2>{t('school.name')}</h2>
              <p>{t('school.body')}</p>
              <Link href="/untuk-sekolah" className={styles.textLink}>
                {t('school.more')}
                {arrow}
              </Link>
              <Link href="/kontak" className={styles.primary}>
                {t('school.cta')}
                {arrow}
              </Link>
            </article>
          </div>
          {!plans.length && (
            <div className={section.notice}>
              <p>
                <strong>{t('catalogUnavailableTitle')}</strong> {t('catalogUnavailableBody')}
              </p>
              <button type="button" onClick={() => window.location.reload()}>
                <Refresh2 size={16} color="currentColor" aria-hidden />
                {t('retry')}
              </button>
            </div>
          )}
        </div>
      </section>
      {visible.length > 1 && (
        <section className={styles.wrap + ' ' + section.comparison}>
          <h2 data-reveal>{t('compare')}</h2>
          <div role="region" aria-label={t('compare')} tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{t('featureLabel')}</th>
                  {visible.map((p) => (
                    <th scope="col" key={p.key}>
                      {name(p)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">{t('priceLabel')}</th>
                  {visible.map((p) => (
                    <td key={p.key}>
                      {price(p)} {periodText(p)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">{t('quotaLabel')}</th>
                  {visible.map((p) => (
                    <td key={p.key}>
                      {p.tokenMonthlyLimit === null
                        ? t('quotaFromCatalog')
                        : number(p.tokenMonthlyLimit)}
                    </td>
                  ))}
                </tr>
                {features.map((f) => (
                  <tr key={f}>
                    <th scope="row">{f}</th>
                    {visible.map((p) => (
                      <td key={p.key}>
                        {p.features.includes(f) ? (
                          <>
                            <TickCircle color="currentColor" size={19} aria-hidden />
                            <span className="sr-only">{t('included')}</span>
                          </>
                        ) : (
                          t('unlisted')
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
