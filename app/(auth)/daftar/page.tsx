'use client';
import { recordMarketing } from '@/src/lib/marketing/metrics';
import { PlanNotice, usePlanQuery } from '../components/PlanNotice';
import { afterAuth } from '@/src/lib/marketing/planChoice';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import AuthShell from '../AuthShell';
import AuthSidePanel from '../components/AuthSidePanel';
import AuthFormShell from '../components/AuthFormShell';
import FormStatus from '../components/FormStatus';
import GoogleAuthButton from '../components/GoogleAuthButton';
import AuthMethodDivider from '../components/AuthMethodDivider';
import FormField from '../components/FormField';
import PasswordField from '../components/PasswordField';
import PhoneField from '../components/PhoneField';
import SubmitButton from '../components/SubmitButton';
import { authService } from '@/src/services/auth/authService';
import {
  validateRegister,
  translateValidationFailure,
} from '@/src/features/auth/validation/auth-validation';
import { useAuthSubmit } from '@/src/features/auth/state/useAuthSubmit';

type FieldKey = 'username' | 'email' | 'phone' | 'password' | 'confirmPassword';

const fieldError = (
  t: (key: string) => string,
  errors: Record<string, string[]>,
  key: FieldKey,
): string | undefined => {
  const first = errors[key]?.[0];
  return first ? t(first) : undefined;
};

export default function RegisterPage() {
  const router = useRouter();
  const t = useTranslations('auth');
  const plan = usePlanQuery();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localErrors, setLocalErrors] = useState<Partial<Record<FieldKey, string>>>({});

  const submit = useAuthSubmit<{
    username: string;
    email: string;
    phone: string;
    password: string;
  }>({
    submit: (input, idempotencyKey) => authService.register(input, idempotencyKey),
    onSuccess: () => {
      recordMarketing('signup_success');
      router.replace(afterAuth('/app', window.location.search));
    },
  });

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateRegister({ username, email, phone, password });
    const next: Partial<Record<FieldKey, string>> = {};
    if (!validation.ok) {
      for (const failure of validation.failures) {
        if (
          failure.field === 'username' ||
          failure.field === 'email' ||
          failure.field === 'phone' ||
          failure.field === 'password'
        ) {
          next[failure.field] = translateValidationFailure(t, failure);
        }
      }
    }
    if (password !== confirmPassword) {
      next.confirmPassword = t('passwordMismatch');
    }
    if (Object.keys(next).length > 0) {
      setLocalErrors(next);
      return;
    }
    setLocalErrors({});
    void submit.submit({
      username: username.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    });
  };

  return (
    <AuthShell
      side={
        <AuthSidePanel
          eyebrow={t('register.sideEyebrow')}
          title={t('register.sideTitle')}
          description={t('register.sideDescription')}
        />
      }
    >
      <AuthFormShell
        title={t('register.title')}
        foot={
          <span className="font-body-sm text-body-sm text-secondary">
            {t('register.termsIntro')}{' '}
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href="/syarat"
              className="text-burgundy underline underline-offset-2"
            >
              {t('register.termsLink')}
            </Link>{' '}
            {t('register.termsAnd')}{' '}
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href="/privasi"
              className="text-burgundy underline underline-offset-2"
            >
              {t('register.privacyLink')}
            </Link>
            .
          </span>
        }
      >
        <div className="flex flex-col gap-5">
          <PlanNotice />
          {process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED !== 'false' && (
            <>
              <GoogleAuthButton intent="daftar" />
              <AuthMethodDivider />
            </>
          )}
        </div>
        <form onSubmit={onSubmit} className="flex flex-col gap-3.5" noValidate>
          <FormStatus
            tone={submit.error?.code === 'DUPLICATE_RESOURCE' ? 'alert' : 'idle'}
            message={submit.statusMessage}
          />
          <div className="grid gap-3.5 sm:grid-cols-[.86fr_1.14fr]">
            <FormField
              label={t('labels.username')}
              error={localErrors.username ?? fieldError(t, submit.fieldErrors, 'username')}
            >
              {(control) => (
                <input
                  {...control}
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
              )}
            </FormField>
            <FormField
              label={t('labels.email')}
              error={localErrors.email ?? fieldError(t, submit.fieldErrors, 'email')}
            >
              {(control) => (
                <input
                  {...control}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              )}
            </FormField>
          </div>
          <PhoneField
            value={phone}
            onChange={setPhone}
            error={localErrors.phone ?? fieldError(t, submit.fieldErrors, 'phone')}
          />
          <p className="font-caption text-caption text-secondary -mt-2">
            {t('register.phoneHelp')}
          </p>
          <PasswordField
            label={t('labels.password')}
            value={password}
            onChange={(value) => {
              setPassword(value);
              if (localErrors.confirmPassword && value === confirmPassword) {
                setLocalErrors((current) => ({ ...current, confirmPassword: undefined }));
              }
            }}
            error={localErrors.password ?? fieldError(t, submit.fieldErrors, 'password')}
            autoComplete="new-password"
          />
          <PasswordField
            label={t('labels.confirmPassword')}
            value={confirmPassword}
            onChange={(value) => {
              setConfirmPassword(value);
              setLocalErrors((current) => ({
                ...current,
                confirmPassword:
                  value.length > 0 && value !== password ? t('passwordMismatch') : undefined,
              }));
            }}
            error={localErrors.confirmPassword}
            autoComplete="new-password"
            showRules={false}
          />
          <SubmitButton
            label={t('register.submit')}
            busyLabel={t('register.submitBusy')}
            busy={submit.busy}
          />
          <p className="text-center font-body-sm text-body-sm text-secondary">
            {t('register.hasAccount')}{' '}
            <Link
              href={plan ? '/masuk?paket=' + plan : '/masuk'}
              className="text-burgundy underline underline-offset-2"
            >
              {t('register.signInLink')}
            </Link>
            .
          </p>
        </form>
      </AuthFormShell>
    </AuthShell>
  );
}
