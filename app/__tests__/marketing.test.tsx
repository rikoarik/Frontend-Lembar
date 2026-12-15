import { describe, expect, it, vi } from 'vitest';

vi.mock('@/src/lib/api/marketingSession', () => ({
  getMarketingSession: vi.fn().mockResolvedValue(null),
}));
import { act, render, screen, within } from '@testing-library/react';
import MarketingLayout from '../(marketing)/layout';

// Render the built-in marketing pages instead of CMS-provided blocks.
vi.mock('@/src/lib/marketing/fetchMarketingPage', () => ({
  fetchMarketingPage: vi.fn().mockResolvedValue(null),
}));

vi.mock('@/app/components/marketing/JsonLd', () => ({
  default: () => null,
}));

// Pricing has no production fallback, so this test supplies a verified catalog response.
vi.mock('@/src/lib/api/plans', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/src/lib/api/plans')>();

  return {
    ...original,
    fetchPublicPlans: vi.fn().mockResolvedValue([
      {
        key: 'free',
        displayName: 'Free',
        priceAmount: 0,
        currency: 'IDR',
        billingPeriod: null,
        tokenMonthlyLimit: 1000,
        features: ['Fitur dasar'],
      },
      {
        key: 'pro',
        displayName: 'Pro',
        priceAmount: 100000,
        currency: 'IDR',
        billingPeriod: 'monthly',
        tokenMonthlyLimit: 50000,
        features: ['Fitur lengkap'],
      },
    ]),
  };
});

import HomePage from '../(marketing)/page';
import SchoolPage from '../(marketing)/untuk-sekolah/page';
import PricingPage from '../(marketing)/harga/page';

async function renderWithLayout(Page: () => Promise<React.ReactElement>) {
  const content = await Page();
  const layout = await MarketingLayout({ children: content });
  let result: ReturnType<typeof render> | undefined;

  await act(async () => {
    result = render(layout);
  });

  return result!;
}

describe('marketing routes — baseline', () => {
  it('home page renders hero, lesson example, sign-in, registration and brand mark', async () => {
    await renderWithLayout(HomePage);

    const hero = await screen.findByRole('heading', {
      level: 1,
      name: /Dari PDF jadi soal/i,
    });
    expect(hero).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Lihat contoh' })).toHaveAttribute(
      'href',
      '#contoh-hasil',
    );
    expect(screen.getByRole('heading', { name: 'Satu materi, dua jenis soal.' })).toBeVisible();

    const header = screen.getByRole('banner');
    expect(within(header).getByRole('link', { name: 'Masuk' })).toBeInTheDocument();
    expect(within(header).getByRole('link', { name: 'Coba Gratis' })).toBeInTheDocument();

    const logoLink = within(header).getByRole('link', { name: /Forma Class — beranda/i });
    const logo = logoLink.querySelector('img');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('alt', '');
    expect(logo).toHaveAttribute('src', '/forma/mark-inverse.svg');
  });

  it('untuk-sekolah page renders pilot h1 and lead CTA', async () => {
    await renderWithLayout(SchoolPage);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Satu ruang untuk semua guru\./i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Coba di satu kelas dulu.')).toBeInTheDocument();
    expect(screen.getByText('Ceritakan kebutuhan kelas')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Konsultasi sekolah' }).length).toBeGreaterThan(0);
  });

  it('harga page renders plans, transparency note, billing FAQ, popular badge', async () => {
    await renderWithLayout(PricingPage);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Paket untuk guru dan sekolah\./i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Gratis' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pro' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Plus' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sekolah & Institusi' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Pertanyaan umum' })).toBeInTheDocument();
    expect(screen.getByText('Populer')).toBeInTheDocument();
  });
});

it('pairs one fractions lesson with two related questions', async () => {
  render(await HomePage());
  const example = within(screen.getByRole('region', { name: 'Satu materi, dua jenis soal.' }));
  expect(example.getByText('Matematika · Kelas 4')).toBeVisible();
  expect(example.getByText('Pecahan senilai')).toBeVisible();
  expect(example.getByText('Pecahan mana yang senilai dengan ½?')).toBeVisible();
  expect(example.getByText('Mengapa ½ dan 2/4 punya nilai yang sama?')).toBeVisible();
  expect(example.getByText('Kunci jawaban').closest('li')).toHaveTextContent('2/4');
});

it('keeps worksheet tools out of the public example', async () => {
  const { container } = render(await HomePage());
  const example = container.querySelector('#contoh-hasil')!;
  expect(example.querySelector('button, input, select, textarea, form')).toBeNull();
  expect(example).not.toHaveTextContent(/Pratinjau|Cetak soal|Edit soal|Buat draf/);
});

it('updates the example bank when a teacher selects another grade', async () => {
  const { default: userEvent } = await import('@testing-library/user-event');
  const user = userEvent.setup();
  render(await SchoolPage());
  expect(screen.getByText('86 soal')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Kelas 9' }));
  expect(screen.getByText('94 soal')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Kelas 9' })).toHaveAttribute('aria-pressed', 'true');
});

it('compares only published rows and switches real billing periods', async () => {
  const { default: userEvent } = await import('@testing-library/user-event');
  const { default: Catalog } = await import('../(marketing)/harga/PlanCatalog');
  const user = userEvent.setup();
  const free = {
    key: 'free',
    displayName: 'Free',
    priceAmount: 0,
    currency: 'IDR',
    billingPeriod: null,
    tokenMonthlyLimit: 1000,
    features: ['A'],
  };
  const month = {
    ...free,
    key: 'pro',
    priceAmount: 100000,
    billingPeriod: 'monthly' as const,
    features: ['B'],
  };
  const year = {
    ...month,
    key: 'plus',
    priceAmount: 900000,
    billingPeriod: 'yearly' as const,
    features: ['C'],
  };
  const view = render(<Catalog plans={[]} />);
  expect(screen.getByText('Harga belum bisa dimuat.')).toBeVisible();
  expect(screen.queryByRole('table')).toBeNull();
  view.rerender(<Catalog plans={[free, month]} />);
  expect(screen.queryByRole('button', { name: 'Tahunan' })).toBeNull();
  view.rerender(<Catalog plans={[free, month, year]} />);
  expect(screen.getByRole('columnheader', { name: 'Pro' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Tahunan' }));
  expect(screen.queryByRole('columnheader', { name: 'Pro' })).toBeNull();
  expect(screen.getByRole('columnheader', { name: 'Plus' })).toBeVisible();
  expect(screen.getByRole('columnheader', { name: 'Gratis' })).toBeVisible();
  expect(screen.getByText('per tahun')).toBeVisible();
});
