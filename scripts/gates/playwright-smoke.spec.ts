import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from 'playwright/test';

const SCREENSHOTS_DIR = resolve(__dirname, '../../docs/frontend/screenshots');
mkdirSync(SCREENSHOTS_DIR, { recursive: true });

const ROUTES = [
  {
    name: 'home',
    path: '/',
    heading: /Dari PDF jadi soal\./i,
    cta: /Buat soal gratis/i,
  },
  {
    name: 'untuk-sekolah',
    path: '/untuk-sekolah',
    heading: /Satu ruang untuk semua guru\./i,
    cta: /Konsultasi sekolah/i,
  },
  {
    name: 'harga',
    path: '/harga',
    heading: /Paket untuk guru dan sekolah\./i,
    cta: /Daftar Sekarang/i,
  },
] as const;

for (const route of ROUTES) {
  test(`${route.name} renders`, async ({ page }, testInfo) => {
    await page.goto(route.path, { waitUntil: 'networkidle' });

    await expect(page.getByLabel(/Forma Class.*beranda/i)).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(route.heading);
    await expect(page.getByRole('link', { name: route.cta }).first()).toBeVisible();

    const lang = await page.evaluate(() => document.documentElement.lang);
    expect(lang).toBe('id');

    const hasOverflow = await page.evaluate(() => {
      const html = document.documentElement;
      const body = document.body;
      return Math.max(html.scrollWidth, body.scrollWidth) > window.innerWidth;
    });
    expect(hasOverflow, `${route.name} should not overflow at ${testInfo.project.name}`).toBe(
      false,
    );

    const sections = page.locator('main > div > section');
    await expect(sections.first()).toBeVisible();
    await expect
      .poll(() =>
        sections.evaluateAll((nodes) => {
          const nav = document.querySelector('header')!.getBoundingClientRect().height;
          const footer = document.querySelector('footer')!.getBoundingClientRect().height;
          return Math.max(
            ...nodes.map((node, i) => {
              const total =
                nav + node.getBoundingClientRect().height + (i === nodes.length - 1 ? footer : 0);
              return Math.abs(total - window.innerHeight);
            }),
          );
        }),
      )
      .toBeLessThanOrEqual(1);

    const accessibility = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const seriousViolations = accessibility.violations.filter(
      (violation) => violation.impact === 'critical' || violation.impact === 'serious',
    );
    expect(
      seriousViolations,
      seriousViolations
        .map((violation) => `${violation.id}: ${violation.help} (${violation.nodes.length})`)
        .join('\n'),
    ).toEqual([]);

    await page.screenshot({
      path: resolve(SCREENSHOTS_DIR, `${route.name}.${testInfo.project.name}.png`),
      fullPage: true,
    });
  });
}

test('home shows a complete lesson in one screen without worksheet controls', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Lihat contoh' }).click();
  const example = page.getByRole('region', { name: 'Satu materi, dua jenis soal.' });
  await expect(
    example.getByRole('heading', { name: 'Pecahan senilai', exact: true }),
  ).toBeVisible();
  await expect(example.locator('button,select,input,textarea')).toHaveCount(0);
  await expect
    .poll(() =>
      example.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        const header = document.querySelector('header')!.getBoundingClientRect();
        return Math.max(
          Math.abs(rect.top - header.bottom),
          Math.abs(rect.bottom - window.innerHeight),
        );
      }),
    )
    .toBeLessThanOrEqual(1);
});

test('home switches to English on desktop and mobile', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Buka menu navigasi' });
  if (await menu.isVisible()) {
    await menu.click();
    await page.getByRole('button', { name: 'English' }).click();
  } else {
    await page.getByRole('combobox', { name: 'Bahasa', exact: true }).selectOption('en');
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('From PDF to quiz.');
  await expect(page.getByRole('heading', { name: 'Equivalent fractions' })).toBeVisible();
  await expect(page.getByText('Which fraction is equal to ½?')).toBeVisible();
});

test('school bank changes grade and keeps contact accessible with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/untuk-sekolah');
  await page.getByRole('link', { name: 'Lihat contoh' }).click();
  const grade = page.getByRole('button', { name: 'Kelas 9' });
  await grade.focus();
  await page.keyboard.press('Enter');
  await expect(grade).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('94 soal')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Hubungi tim Forma' })).toHaveAttribute(
    'href',
    '/kontak',
  );
  await expect(page.locator('main img').first()).toHaveCSS('animation-name', 'none');
});

test('pricing FAQ opens with a keyboard and routes to signup', async ({ page }) => {
  await page.goto('/harga');
  const billing = page.getByText('Apakah ada biaya tersembunyi?');
  await billing.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/Detail harga dan metode pembayaran/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Daftar sekarang' }).first()).toHaveAttribute(
    'href',
    '/daftar',
  );
});
