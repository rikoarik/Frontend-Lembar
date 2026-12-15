import { afterEach, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import LandingPage from '../(marketing)/page';
import { fetchMarketingPage } from '@/src/lib/marketing/fetchMarketingPage';

const state = vi.hoisted(() => ({ locale: 'id', session: null as { homePath: string } | null }));
vi.mock('next-intl/server', () => ({
  getLocale: async () => state.locale,
  getTranslations: async () => (key: string) => key,
  getFormatter: async () => ({ number: String }),
}));
vi.mock('@/src/lib/api/session', () => ({ backendBaseUrl: () => 'https://api.example.test' }));
vi.mock('@/src/lib/api/marketingSession', () => ({
  getMarketingSession: async () => state.session,
}));
vi.mock('@/src/lib/api/plans', () => ({ fetchPublicPlans: async () => [] }));
afterEach(() => {
  vi.unstubAllGlobals();
  state.locale = 'id';
  state.session = null;
});
function cms(blocks: unknown[]) {
  const fetcher = vi
    .fn()
    .mockResolvedValue(Response.json({ data: { blocks, seo: { title: 'Demo' } } }));
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
}
const hero = {
  id: 'hero',
  type: 'hero',
  heading: 'CMS demo',
  ctas: [{ id: 'sign-up', href: '/register', label: 'Try', enabled: true, variant: 'primary' }],
};
it('renders a published home with the local signup route', async () => {
  const fetcher = cms([hero]);
  const html = renderToStaticMarkup(await LandingPage());
  expect(fetcher.mock.calls[0][0]).toBe(
    'https://api.example.test/v1/public/marketing/pages/home?locale=id-ID',
  );
  expect(html).toContain('CMS demo');
  expect(html).toContain('id="contoh-hasil"');
  expect(html).toContain('id="demo-ujian"');
  expect(html).toContain('howTitle');
  expect(html).toContain('whyTitle');
  expect(html).toContain('href="/daftar"');
});
it('routes an authenticated visitor to their dashboard', async () => {
  state.session = { homePath: '/app' };
  cms([hero]);
  const html = renderToStaticMarkup(await LandingPage());
  expect(html).toContain('href="/app"');
  expect(html).not.toContain('href="/register"');
});
it('retains the local hero when the CMS only supplies pricing', async () => {
  cms([{ type: 'pricing' }]);
  const html = renderToStaticMarkup(await LandingPage());
  expect(html).toContain('id="contoh-hasil"');
  expect(html).toContain('href="#contoh-hasil"');
});
it('does not replace the English home with Indonesian CMS content', async () => {
  state.locale = 'en';
  const fetcher = cms([hero]);
  expect(await fetchMarketingPage('home')).toBeNull();
  expect(fetcher).not.toHaveBeenCalled();
});
