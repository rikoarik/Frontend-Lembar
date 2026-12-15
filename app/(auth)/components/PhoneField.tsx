import { Dropdown } from '@/app/components/ui/Dropdown';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

export type CountryDial = {
  code: string;
  flag: string;
  dial: string;
  max: number;
  sample: string;
};

export const DIAL_COUNTRIES: readonly CountryDial[] = [
  { code: 'ID', flag: '🇮🇩', dial: '+62', max: 12, sample: '812 3456 7890' },
  { code: 'MY', flag: '🇲🇾', dial: '+60', max: 11, sample: '12 345 6789' },
  { code: 'SG', flag: '🇸🇬', dial: '+65', max: 10, sample: '8123 4567' },
  { code: 'TL', flag: '🇹🇱', dial: '+670', max: 9, sample: '772 1234' },
  { code: 'PH', flag: '🇵🇭', dial: '+63', max: 11, sample: '917 123 4567' },
  { code: 'AU', flag: '🇦🇺', dial: '+61', max: 10, sample: '412 345 678' },
  { code: 'JP', flag: '🇯🇵', dial: '+81', max: 11, sample: '90 1234 5678' },
  { code: 'KR', flag: '🇰🇷', dial: '+82', max: 11, sample: '10 1234 5678' },
  { code: 'US', flag: '🇺🇸', dial: '+1', max: 10, sample: '202 555 0143' },
  { code: 'GB', flag: '🇬🇧', dial: '+44', max: 11, sample: '7911 123456' },
];

const DEFAULT_COUNTRY = DIAL_COUNTRIES[0];

function findCountry(code: string): CountryDial {
  return DIAL_COUNTRIES.find((country) => country.code === code) ?? DEFAULT_COUNTRY;
}

function digitsOnly(input: string) {
  return input.replace(/\D+/g, '');
}

function localDigits(value: string, country: CountryDial): string {
  const digits = digitsOnly(value);
  const dial = digitsOnly(country.dial);
  return digits.startsWith(dial) ? digits.slice(dial.length) : digits;
}

function formatForCountry(value: string, country: CountryDial): string {
  const digits = digitsOnly(value).slice(0, country.max);
  if (!digits) return '';

  if (country.code === 'ID' || country.code === 'MY' || country.code === 'AU') {
    return digits.replace(/(\d{3,4})(\d{3,4})?(\d+)?/, (_match, a, b, c) =>
      [a, b, c].filter(Boolean).join(' '),
    );
  }
  if (
    country.code === 'SG' ||
    country.code === 'JP' ||
    country.code === 'KR' ||
    country.code === 'TL'
  ) {
    return digits.replace(/(\d{3,4})(\d{4})?(\d+)?/, (_match, a, b, c) =>
      [a, b, c].filter(Boolean).join(' '),
    );
  }
  if (country.code === 'US' || country.code === 'PH') {
    return digits.replace(/(\d{3})(\d{3})(\d+)?/, (_match, a, b, c) =>
      [a, b, c].filter(Boolean).join(' '),
    );
  }
  if (country.code === 'GB') {
    return digits.replace(/(\d{4})(\d+)?/, (_match, a, b) => [a, b].filter(Boolean).join(' '));
  }
  return digits;
}

function fullPhone(country: CountryDial, local: string): string {
  const formatted = formatForCountry(local, country);
  return formatted ? `${country.dial} ${formatted}` : '';
}

type PhoneFieldProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  defaultCountry?: string;
  autoComplete?: string;
};

export default function PhoneField({
  value,
  onChange,
  error,
  defaultCountry,
  autoComplete = 'tel',
}: PhoneFieldProps) {
  const t = useTranslations('auth');
  const reactId = useId();
  const inputId = `${reactId}-input`;
  const selectId = `${reactId}-country`;
  const errorId = error ? `${reactId}-error` : undefined;
  const [country, setCountry] = useState(() => findCountry(defaultCountry ?? DEFAULT_COUNTRY.code));

  const visibleValue = formatForCountry(localDigits(value, country), country);

  const handleCountryChange = (code: string) => {
    const next = findCountry(code);
    const local = localDigits(value, country);
    setCountry(next);
    onChange(fullPhone(next, local));
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="font-caption text-caption font-medium text-ink">
        {t('labels.phone')}
      </label>
      <div className="relative">
        <Dropdown
          variant="country"
          id={selectId}
          aria-label={t('labels.selectCountry')}
          value={country.code}
          display={country.flag + ' ' + country.dial}
          options={DIAL_COUNTRIES.map((entry) => ({
            value: entry.code,
            search: t(`countries.${entry.code}`),
            label: entry.flag + ' ' + t(`countries.${entry.code}`) + ' (' + entry.dial + ')',
          }))}
          onValueChange={handleCountryChange}
        />
        <input
          id={inputId}
          type="tel"
          inputMode="numeric"
          pattern="[0-9 ]*"
          autoComplete={autoComplete}
          value={visibleValue}
          onChange={(event) => onChange(fullPhone(country, event.target.value))}
          placeholder={country.sample}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className="h-11 w-full rounded-md border border-border-subtle bg-paper pl-[7.2rem] pr-3 font-body-default text-body-default text-ink placeholder:text-secondary/70 transition-colors focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy/30"
        />
      </div>
      {error ? (
        <p id={errorId} role="alert" className="font-caption text-caption text-burgundy">
          {error}
        </p>
      ) : null}
    </div>
  );
}
