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
    heading: /Workspace Organisasi untuk Institusi Sekolah/i,
    cta: /Diskusikan kebutuhan sekolah/i,
  },
  {
    name: 'harga',
    path: '/harga',
    heading: /Pilih paket yang sesuai dengan cara Anda mengajar\./i,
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

test('home worksheet preview prints only the student copy', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Coba demo' }).click();
  const demo = page.getByRole('region', { name: 'Coba buat soal.' });
  await demo.getByLabel('Mata pelajaran').selectOption('math');
  await demo.getByRole('button', { name: 'Buat draf soal' }).click();
  await demo.getByRole('button', { name: 'Edit soal' }).click();
  const editor = demo.getByRole('textbox');
  const question = 'Pecahan mana yang sama dengan 1/2?';
  await editor.fill(question);
  await demo.getByRole('button', { name: 'Pratinjau' }).click();
  await expect(demo.getByText('Kunci')).toHaveCount(0);
  await expect(demo.getByRole('button', { name: 'Cetak soal' })).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('heading', { level: 1 })).toBeHidden();
  await expect(page.locator('footer')).toBeHidden();
  await expect(demo.getByText('1. ' + question)).toBeVisible();
  await expect(demo.getByRole('listitem')).toHaveCount(12);
  await expect(page.getByRole('button')).toHaveCount(0);
  await page.emulateMedia({ media: 'screen' });
  await demo.getByRole('button', { name: 'Kembali' }).click();
  await demo.getByRole('button', { name: 'Edit soal' }).click();
  await expect(editor).toHaveValue(question);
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
  await page.getByRole('button', { name: 'Edit question' }).click();
  await expect(page.getByRole('textbox', { name: 'Edit question' })).toHaveValue(
    'What role does rice play in a food chain?',
  );
});
