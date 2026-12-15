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
      name: /Buat soal lebih mudah/i,
    });
    expect(hero).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Lihat contoh' })).toHaveAttribute(
      'href',
      '#contoh-hasil',
    );
    expect(
      screen.getByRole('heading', { name: 'Dari bahan ajar sampai ke meja siswa.' }),
    ).toBeVisible();

    const header = screen.getByRole('banner');
    expect(within(header).getByRole('link', { name: 'Masuk' })).toBeInTheDocument();
    expect(within(header).getByRole('link', { name: 'Mulai sekarang' })).toBeInTheDocument();

    const logoLink = within(header).getByRole('link', { name: /Forma Class — beranda/i });
    const logo = logoLink.querySelector('img');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('alt', '');
    expect(logo).toHaveAttribute('src', '/forma/mark.svg');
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

  it('harga page renders plans, transparency note, billing FAQ without unsupported popularity claims', async () => {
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
    expect(screen.queryByText('Populer')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mulai Pro' })).toHaveAttribute(
      'href',
      '/daftar?paket=pro',
    );
  });
});

it('lets a teacher revise a sample and separates the student sheet from the key', async () => {
  const { default: userEvent } = await import('@testing-library/user-event');
  const user = userEvent.setup();
  render(await HomePage());
  const lab = within(screen.getByRole('region', { name: 'Dari bahan ajar sampai ke meja siswa.' }));
  await user.click(lab.getByRole('button', { name: 'Perjelas pertanyaan' }));
  expect(lab.getByText(/Pecahan manakah/)).toBeVisible();
  await user.click(lab.getByRole('button', { name: /Lembar siswa/ }));
  expect(lab.queryByText(/Tiga dari delapan/)).toBeNull();
  await user.click(lab.getByRole('button', { name: /Kunci guru/ }));
  expect(lab.getByText(/Tiga dari delapan/)).toBeVisible();
  expect(lab.getByRole('link', { name: 'Unduh contoh PDF' })).toHaveAttribute(
    'href',
    '/forma/sample-id.pdf',
  );
});
it('shows material and answers without requiring an upload', async () => {
  const { default: userEvent } = await import('@testing-library/user-event');
  const user = userEvent.setup();
  render(await HomePage());
  const stages = within(screen.getByRole('group', { name: 'Tahap pembuatan soal' }));
  await user.click(stages.getByRole('button', { name: 'Materi' }));
  expect(screen.getByText(/Kupu-kupu mengalami metamorfosis/)).toBeVisible();
  await user.click(stages.getByRole('button', { name: 'Kunci' }));
  expect(screen.getByText(/Ulat berubah menjadi kepompong/)).toBeVisible();
});
it('updates the example bank when a teacher selects another grade', async () => {
  const { default: userEvent } = await import('@testing-library/user-event');
  const user = userEvent.setup();
  render(await SchoolPage());
  expect(screen.getByText('86 soal')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Kelas 6' }));
  expect(screen.getByText('94 soal')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Kelas 6' })).toHaveAttribute('aria-pressed', 'true');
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
