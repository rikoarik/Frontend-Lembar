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
    heading: /Dari materi ajar, menjadi asesmen yang bermakna\./i,
    cta: /Mulai gratis/i,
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

test('student demo answers, grades and resets without a login', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('#demo-ujian');
  await expect(demo).toBeVisible();
  const submit = demo.getByRole('button', { name: 'Periksa jawaban' });
  await expect(submit).toBeDisabled();
  await demo.getByRole('radio', { name: 'Pengurai', exact: true }).check();
  await submit.click();
  await expect(demo.getByRole('status')).toContainText('Belum tepat.');
  await demo.getByRole('button', { name: 'Coba lagi' }).click();
  await expect(submit).toBeDisabled();
  await demo.getByRole('radio', { name: 'Produsen', exact: true }).check();
  await submit.click();
  await expect(demo.getByRole('status')).toContainText('Jawaban benar!');
});

test('unauthenticated teacher and superadmin routes redirect to login', async ({ page }) => {
  for (const route of ['/app', '/school', '/ops']) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/masuk(?:\?|$)/);
  }
});

test('cross-site login write is rejected before reaching the backend', async ({ request }) => {
  const response = await request.post('/v1/auth/login', {
    headers: { origin: 'https://untrusted.example', 'sec-fetch-site': 'cross-site' },
    data: { identifier: 'qa@example.invalid', password: 'test-only-not-real' },
  });
  expect(response.status()).toBe(403);
  expect((await response.json()).error.code).toBe('ORIGIN_FORBIDDEN');
});

test('public exam links send privacy headers', async ({ request }) => {
  const response = await request.get('/attempt/qa-nonexistent-example');
  expect(response.headers()['referrer-policy']).toBe('no-referrer');
  expect(response.headers()['x-robots-tag']).toContain('noindex');
  expect(response.headers()['cache-control']).toContain('no-store');
});
