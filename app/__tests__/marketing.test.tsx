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
  it('home page renders hero, editable sample, sign-in, registration and brand mark', async () => {
    await renderWithLayout(HomePage);

    const hero = await screen.findByRole('heading', {
      level: 1,
      name: /Dari PDF jadi soal/i,
    });
    expect(hero).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Coba demo' })).toHaveAttribute(
      'href',
      '#contoh-hasil',
    );
    expect(screen.getByText('Apa peran padi dalam rantai makanan?')).toBeVisible();
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(screen.getByRole('combobox', { name: 'Contoh materi' })).toHaveValue('science');
    expect(screen.getByRole('button', { name: 'Pratinjau' })).toBeEnabled();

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

it('lets a teacher edit a sample, checks blank drafts and hides the key from students', async () => {
  const { default: userEvent } = await import('@testing-library/user-event');
  const user = userEvent.setup();
  render(await HomePage());
  const demo = within(screen.getByRole('region', { name: 'Coba buat soal.' }));
  await user.selectOptions(demo.getByLabelText('Mata pelajaran'), 'math');
  await user.click(demo.getByRole('button', { name: 'Buat draf soal' }));
  await user.click(demo.getByRole('button', { name: 'Edit soal' }));
  const editor = demo.getByRole('textbox');
  expect(editor).toHaveValue('Pecahan mana yang senilai dengan setengah?');
  expect(demo.getByText(/Kunci/)).toBeVisible();
  await user.clear(editor);
  const preview = demo.getByRole('button', { name: 'Pratinjau' });
  expect(preview).toBeDisabled();
  await user.type(editor, 'Manakah yang sama dengan 1/2?');
  await user.click(preview);
  expect(demo.getByText('1. Manakah yang sama dengan 1/2?')).toBeVisible();
  expect(demo.queryByText(/Kunci/)).toBeNull();
  expect(demo.getByRole('button', { name: 'Cetak soal' })).toBeEnabled();
  await user.click(demo.getByRole('button', { name: 'Kembali' }));
  await user.selectOptions(demo.getByLabelText('Contoh materi'), 'language');
  await user.click(demo.getByRole('button', { name: 'Buat draf soal' }));
  expect(demo.getAllByRole('listitem')).toHaveLength(3);
  await user.selectOptions(demo.getByLabelText('Mata pelajaran'), 'math');
  await user.click(demo.getByRole('button', { name: 'Buat draf soal' }));
  await user.click(demo.getByRole('button', { name: 'Edit soal' }));
  expect(demo.getByRole('textbox')).toHaveValue('Manakah yang sama dengan 1/2?');
  await user.click(demo.getByRole('button', { name: 'Atur ulang' }));
  expect(demo.getByRole('textbox')).toHaveValue('Pecahan mana yang senilai dengan setengah?');
});

it('cycles sample questions and keeps the written answer out of print', async () => {
  const { default: userEvent } = await import('@testing-library/user-event');
  const user = userEvent.setup();
  render(await HomePage());
  const demo = within(screen.getByRole('region', { name: 'Coba buat soal.' }));
  await user.click(demo.getByRole('button', { name: 'Soal sebelumnya' }));
  expect(demo.getByText(/05 \/ 05/)).toBeVisible();
  await user.click(demo.getByRole('button', { name: 'Soal berikutnya' }));
  expect(demo.getByText(/01 \/ 05/)).toBeVisible();
  await user.selectOptions(demo.getByLabelText('Kelas'), 'math');
  expect(demo.getByLabelText('Contoh materi')).toHaveDisplayValue('Pecahan.pdf');
  await user.click(demo.getByLabelText('Esai'));
  await user.click(demo.getByRole('button', { name: 'Buat draf soal' }));
  expect(demo.getByText(/2\/4 senilai/)).toBeVisible();
  expect(demo.queryAllByRole('listitem')).toHaveLength(0);
  await user.click(demo.getByRole('button', { name: 'Pratinjau' }));
  expect(demo.queryByText(/2\/4 senilai/)).toBeNull();
  expect(demo.getByText(/3. Berapa seperempat/)).toBeVisible();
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
