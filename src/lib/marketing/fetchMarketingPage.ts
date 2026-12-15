import { backendBaseUrl } from '@/src/lib/api/session';
import { getLocale } from 'next-intl/server';
import type { components } from '@/src/lib/api/schema';

export type MarketingPageDocument = components['schemas']['MarketingPageDocument'];
export type MarketingSlug = MarketingPageDocument['slug'];

const TIMEOUT_MS = 3000;

/**
 * Fetches a published marketing page document from the CMS.
 * Returns null on any error, timeout, or 404 — callers must render seed fallback.
 * Supports ETag-based conditional requests via Next.js fetch cache tags.
 */
export async function fetchMarketingPage(
  slug: MarketingSlug,
): Promise<MarketingPageDocument | null> {
  // Only Indonesian documents are currently published by the CMS.
  if ((await getLocale()) === 'en') return null;
  const url = `${backendBaseUrl()}/v1/public/marketing/pages/${slug}?locale=id-ID`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 300, tags: [`marketing-page-${slug}`] },
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) return null;

    const json = (await res.json()) as { data: MarketingPageDocument };
    const blocks = json?.data?.blocks;
    if (
      !json?.data?.seo ||
      !Array.isArray(blocks) ||
      !blocks.length ||
      blocks.some((block) => !block || typeof block.type !== 'string')
    )
      return null;
    if (slug === 'home' && blocks.every((block) => block.type === 'pricing')) return null;
    return json.data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
