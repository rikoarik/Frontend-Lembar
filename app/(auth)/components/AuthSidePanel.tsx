import { TickCircle } from 'iconsax-react';
import styles from '../account.module.css';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import Logo from '@/app/components/marketing/Logo';

type AuthSidePanelProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  proofs?: readonly string[];
};

export default function AuthSidePanel({ eyebrow, title, description, proofs }: AuthSidePanelProps) {
  const t = useTranslations('auth');
  const site = useTranslations('marketing.site');
  const common = useTranslations('common');
  const resolvedEyebrow = eyebrow ?? t('side.defaultEyebrow');
  const resolvedProofs = proofs ?? [t('side.proofPrivacy'), t('side.proofDraft')];
  return (
    <aside className="hidden min-h-screen flex-col bg-brand-accent px-unit-12 py-unit-8 text-white lg:flex">
      <Link
        href="/"
        aria-label={`${common('brand')} — ${t('backToHome')}`}
        className="flex w-fit items-center gap-unit-3 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fixed"
      >
        <Logo variant="mark" tone="inverse" alt="" width={32} height={32} priority />
        <span className="font-h3 text-h3 font-semibold text-white">{common('brand')}</span>
      </Link>

      <div className="my-auto flex max-w-[32rem] flex-col gap-unit-6 py-unit-16">
        <p className="font-label-semibold text-label-semibold text-on-primary/70">
          {resolvedEyebrow}
        </p>
        <h2 className="text-balance font-h1 text-h1 leading-tight text-white">{title}</h2>
        {description ? (
          <p className="max-w-[58ch] text-pretty font-body-lead text-body-lead text-on-primary/80">
            {description}
          </p>
        ) : null}
        <div aria-hidden="true" className={styles.specimen}>
          <div>
            <strong>
              {site('sheet')} · {site('grade')}
            </strong>
            <span>{site('sample')}</span>
          </div>
          <h3>{site('subtitle')}</h3>
          <Image
            alt=""
            src="/forma/life.svg"
            loading="eager"
            unoptimized
            width={610}
            height={195}
          />
        </div>
      </div>

      <div className="max-w-[32rem] border-t border-white/20 pt-unit-6">
        <ul className="flex flex-col gap-unit-4" aria-label={t('side.commitmentsLabel')}>
          {resolvedProofs.map((proof) => (
            <li key={proof} className="flex items-start gap-unit-3">
              <TickCircle aria-hidden color="#c8f589" size={18} className="shrink-0 mt-0.5" />
              <span className="font-body-sm text-body-sm leading-relaxed text-on-primary/80">
                {proof}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
