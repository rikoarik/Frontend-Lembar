import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from 'playwright/test';

const SCREENSHOTS_DIR = resolve(__dirname, '../../test-results/marketing-screenshots');
mkdirSync(SCREENSHOTS_DIR, { recursive: true });

const ROUTES = [
  {
    name: 'home',
    path: '/',
    heading: /Buat soal lebih mudah\./i,
    cta: /Buat soal pertama/i,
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
    // Sections expand naturally with copy, user zoom and open controls.
    const overlaps = await sections.evaluateAll((nodes) =>
      nodes.some(
        (node, i) =>
          i > 0 &&
          node.getBoundingClientRect().top + 1 < nodes[i - 1].getBoundingClientRect().bottom,
      ),
    );
    expect(overlaps).toBe(false);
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

test('demo keeps revisions and separates the student sheet from the key', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Lihat contoh', exact: true }).click();
  const lab = page.locator('#contoh-hasil');
  await lab.getByRole('button', { name: 'Perjelas pertanyaan' }).click();
  await lab.getByRole('button', { name: 'Edit soal' }).click();
  await lab.getByRole('textbox').fill('Tuliskan pecahan untuk bagian berwarna.');
  await lab.getByRole('button', { name: 'Simpan perubahan' }).click();
  await lab.getByRole('button', { name: /Lembar siswa/ }).click();
  await expect(lab.getByText(/Tuliskan pecahan untuk/)).toBeVisible();
  await expect(lab.locator('.fc-solution')).toHaveCount(0);
  await lab.getByRole('button', { name: /Kunci guru/ }).click();
  await expect(lab.locator('.fc-solution')).toContainText('⅜');
  const download = page.waitForEvent('download');
  await lab.getByRole('link', { name: 'Unduh contoh PDF' }).click();
  expect((await download).suggestedFilename()).toBe('sample-id.pdf');
});
test('home switches to English on desktop and mobile', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Buka menu navigasi' });
  if (await menu.isVisible()) {
    await menu.click();
    await page.locator('#fc-mobile [role=combobox]').click();
  } else {
    await page.getByRole('combobox', { name: 'Bahasa', exact: true }).click();
  }
  await page.getByRole('option', { name: 'English' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Create quizzes with ease.');
  await expect(page.getByRole('heading', { name: 'Simple fractions' })).toBeVisible();
  await expect(page.getByText('1. How many parts are shaded?')).toBeVisible();
});
test('school bank changes grade and keeps contact accessible with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/untuk-sekolah');
  await page.getByRole('link', { name: 'Lihat contoh' }).click();
  const grade = page.getByRole('button', { name: 'Kelas 6' });
  await grade.focus();
  await page.keyboard.press('Enter');
  await expect(grade).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('94 soal')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Hubungi tim Forma' })).toHaveAttribute(
    'href',
    '/kontak#sekolah',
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
